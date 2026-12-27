// frontend/services/apiClient.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://napstertec-os-backend.onrender.com/api';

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
      // Global 401 Unauthorized Handler (e.g., token expired)
      if (response.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('os_token');
        window.location.href = '/admin'; // Force redirect to login
      }
      
      throw new Error(data?.error || data?.message || `HTTP Error: ${response.status}`);
    }

    return data;
  } catch (error: any) {
    console.error(`[API Client Error] ${endpoint}:`, error.message);
    throw error;
  }
};
