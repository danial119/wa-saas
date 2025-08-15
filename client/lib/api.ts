// API utility functions with authentication

const getAuthHeaders = () => {
  const token = localStorage.getItem("auth_token");
  return token
    ? {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    : {
        "Content-Type": "application/json",
      };
};

export const apiCall = async (
  url: string,
  options: RequestInit = {},
): Promise<any> => {
  // Set more reasonable timeout based on environment
  const timeoutMs = import.meta.env.DEV ? 20000 : 30000; // 20s dev, 30s prod

  if (!options.signal) {
    options.signal = AbortSignal.timeout(timeoutMs);
  }

  try {
    const headers = getAuthHeaders();

    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    }).catch((fetchError) => {
      // Immediately catch any fetch failures and throw our custom error
      console.log(`Fetch failed for ${url}:`, fetchError.message);
      const apiError = new Error("API_UNAVAILABLE");
      (apiError as any).isAPIUnavailable = true;
      (apiError as any).originalUrl = url;
      (apiError as any).originalError = fetchError;
      throw apiError;
    });

    // If unauthorized, redirect to login
    if (response.status === 401) {
      localStorage.removeItem("auth_token");
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    // Check if response is ok
    if (!response.ok) {
      // For client errors (4xx), try to read the error message from response body
      if (response.status >= 400 && response.status < 500) {
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            if (errorData && errorData.message) {
              const error = new Error(errorData.message);
              // Attach additional error info for better handling
              (error as any).errorCode = errorData.error;
              (error as any).suggestion = errorData.suggestion;
              throw error;
            }
          }
        } catch (parseError) {
          // If JSON parsing fails, fall through to generic error
          console.warn("Failed to parse error response:", parseError);
        }
      }

      const errorMessage = `HTTP error! status: ${response.status}`;
      console.error(errorMessage);
      throw new Error(errorMessage);
    }

    // Parse JSON response
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }

    // For non-JSON responses, return the response object
    return response;
  } catch (error: any) {
    // Handle network errors, CORS errors, etc.
    if (
      error.name === "TypeError" &&
      (error.message.includes("Failed to fetch") || error.message.includes("NetworkError"))
    ) {
      // For production deployments on fly.dev, the backend might not be available
      // Return a special error that can be caught by API clients
      console.log(`API endpoint ${url} not available - backend may not be deployed`);

      // Create a special error object that indicates API unavailability
      const apiError = new Error("API_UNAVAILABLE");
      (apiError as any).isAPIUnavailable = true;
      (apiError as any).originalUrl = url;
      throw apiError;
    }

    // Handle timeout errors
    if (error.name === "AbortError") {
      console.warn(`⏱️ API timeout for ${url} - server took longer than ${timeoutMs}ms to respond`);

      // In development, provide more helpful messaging
      if (import.meta.env.DEV) {
        console.log("💡 Development tip: Server might be starting up or under heavy load");
        throw new Error("Request timeout - server may be starting up");
      } else {
        throw new Error("Request timeout - server is taking longer than expected to respond");
      }
    }

    // Re-throw other errors
    throw error;
  }
};

export const apiGet = async (url: string) => {
  return apiCall(url, { method: "GET" });
};

export const apiPost = async (url: string, data?: any) => {
  return apiCall(url, {
    method: "POST",
    body: data ? JSON.stringify(data) : undefined,
  });
};

export const apiPut = async (url: string, data?: any) => {
  return apiCall(url, {
    method: "PUT",
    body: data ? JSON.stringify(data) : undefined,
  });
};

export const apiDelete = async (url: string) => {
  return apiCall(url, { method: "DELETE" });
};
