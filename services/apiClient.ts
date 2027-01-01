// frontend/services/apiClient.ts

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://napstertec-os-backend.onrender.com/api';

interface FetchOptions extends RequestInit {
  data?: any;
}

export const apiClient = async (endpoint: string, options: FetchOptions = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('os_token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config: RequestInit = {
    ...options,
    headers,
  };

  if (options.data) {
    config.body = JSON.stringify(options.data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const requestPath = endpoint.split('?')[0];
      // Global 401 Unauthorized Handler (e.g., token expired).
      // Skip login and login verification so the login form can show the error message.
      if (response.status === 401 && !requestPath.startsWith('/auth/login') && typeof window !== 'undefined') {
        localStorage.removeItem('os_token');
        window.location.href = '/admin'; // Force redirect to login
      }

      const fallbackMessage = response.status === 429
        ? 'Too many login attempts. Please wait before trying again.'
        : `HTTP Error: ${response.status}`;
      throw new Error(data?.error || data?.message || fallbackMessage);
    }

    return data;
  } catch (error: any) {
    console.error(`[API Client Error] ${endpoint}:`, error.message);
    throw error;
  }
};
