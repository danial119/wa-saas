import { useState, useEffect, useCallback } from 'react';
import { apiCall } from '@/lib/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useApi<T>(
  url: string, 
  options?: RequestInit,
  defaultValue: T | null = null
): UseApiState<T> {
  const [data, setData] = useState<T | null>(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiCall(url, options);
      setData(response);
    } catch (err: any) {
      // Handle different types of errors gracefully
      if (err.message.includes('timeout') || err.message.includes('Request timeout')) {
        setError('Connection timeout - using offline mode');
        console.log('API timeout for', url, '- continuing with cached/default data');
      } else if (err.message.includes('Network error')) {
        setError('Network error - using offline mode');
        console.log('Network error for', url, '- continuing with cached/default data');
      } else {
        setError(err.message || 'An error occurred');
        console.error('API error for', url, ':', err);
      }
      
      // Keep existing data on error if we have it
      if (data === null && defaultValue !== null) {
        setData(defaultValue);
      }
    } finally {
      setLoading(false);
    }
  }, [url, options, defaultValue]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
}

// Hook for API calls that can work offline with mock data
export function useApiWithFallback<T>(
  url: string,
  mockData: T,
  options?: RequestInit
): UseApiState<T> {
  const [data, setData] = useState<T>(mockData);
  const [loading, setLoading] = useState(false); // Start with false since we have mock data
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiCall(url, options);
      setData(response?.data || response || mockData);
    } catch (err: any) {
      // Silently fall back to mock data
      console.log('API unavailable for', url, '- using fallback data');
      setError(null); // Don't show error to user
      setData(mockData);
    } finally {
      setLoading(false);
    }
  }, [url, options, mockData]);

  useEffect(() => {
    // Only fetch if we're not in offline mode
    if (navigator.onLine !== false) {
      fetchData();
    }
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
}

// Hook for POST/PUT/DELETE operations
export function useApiMutation<T, P = any>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(async (
    url: string, 
    data?: P, 
    options: RequestInit = {}
  ): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiCall(url, {
        method: 'POST',
        ...options,
        body: data ? JSON.stringify(data) : undefined,
      });

      return response;
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    mutate,
    loading,
    error
  };
}
