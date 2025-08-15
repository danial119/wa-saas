import { useEffect, useRef, useCallback } from 'react';
import { SafeResizeObserver } from '@/lib/utils';

/**
 * Safe ResizeObserver hook that prevents loops and handles errors gracefully
 * Ideal for React Flow components and other dynamic layouts
 */
export function useSafeResizeObserver<T extends Element>(
  callback: ResizeObserverCallback,
  enabled = true
) {
  const ref = useRef<T>(null);
  const observerRef = useRef<SafeResizeObserver | null>(null);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  callbackRef.current = callback;

  const safeCallback = useCallback<ResizeObserverCallback>((entries, observer) => {
    try {
      callbackRef.current(entries, observer);
    } catch (error) {
      // Additional safety net
      console.error('useSafeResizeObserver callback error:', error);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Create observer
    observerRef.current = new SafeResizeObserver(safeCallback);

    // Observe the current element if it exists
    if (ref.current) {
      observerRef.current.observe(ref.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [safeCallback, enabled]);

  // Handle element changes
  useEffect(() => {
    if (!enabled || !observerRef.current) return;

    if (ref.current) {
      observerRef.current.observe(ref.current);
    }

    return () => {
      if (observerRef.current && ref.current) {
        observerRef.current.unobserve(ref.current);
      }
    };
  }, [enabled]);

  return ref;
}

/**
 * Alternative hook for when you already have a ref
 */
export function useSafeResizeObserverWithRef<T extends Element>(
  element: T | null,
  callback: ResizeObserverCallback,
  enabled = true
) {
  const observerRef = useRef<SafeResizeObserver | null>(null);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  callbackRef.current = callback;

  const safeCallback = useCallback<ResizeObserverCallback>((entries, observer) => {
    try {
      callbackRef.current(entries, observer);
    } catch (error) {
      // Additional safety net
      console.error('useSafeResizeObserverWithRef callback error:', error);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Create observer
    observerRef.current = new SafeResizeObserver(safeCallback);

    // Observe the element if it exists
    if (element) {
      observerRef.current.observe(element);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [element, safeCallback, enabled]);

  return observerRef.current;
}
