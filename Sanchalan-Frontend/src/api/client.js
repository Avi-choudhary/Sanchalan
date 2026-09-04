/**
 * Sanchalan Central API Client
 * Configured HTTP client targeting the FastAPI backend.
 * Reads base URL from Vite environment variable: VITE_API_BASE_URL
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Universal JSON fetch wrapper with timeout and standardized error handling
 * @param {string} endpoint - API path (e.g. '/api/v1/simulation/run')
 * @param {Object} options - Standard fetch options
 * @param {number} timeoutMs - Request timeout in milliseconds (default: 8000ms)
 * @returns {Promise<any>}
 */
export async function apiClient(endpoint, options = {}, timeoutMs = 8000) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      let errorBody = null;
      try {
        errorBody = await response.json();
      } catch {
        errorBody = await response.text();
      }
      const message = (errorBody && errorBody.detail)
        ? (typeof errorBody.detail === 'string' ? errorBody.detail : JSON.stringify(errorBody.detail))
        : `API request failed with status ${response.status} (${response.statusText})`;
      
      throw new ApiError(message, response.status, errorBody);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timer);
    if (error.name === 'AbortError') {
      throw new ApiError(`Request timeout after ${timeoutMs}ms`, 408);
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error.message || 'Network connection failed', 0);
  }
}

export { API_BASE_URL, ApiError };
export default apiClient;
