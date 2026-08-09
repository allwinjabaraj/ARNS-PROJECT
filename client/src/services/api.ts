const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; message: string; data?: T; error?: any }> {
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Include HTTP-only cookies
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const result = await response.json();
    if (!response.ok) {
      return {
        success: false,
        message: result.message || 'API request failed',
        error: result.error,
      };
    }
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Network communication error',
    };
  }
}
