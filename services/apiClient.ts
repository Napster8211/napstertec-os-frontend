// src/services/apiClient.ts

const BASE_URL = 'https://napstertec-os-backend.onrender.com/api';

/**
 * Enterprise API Interceptor
 * Prepares the architecture for refresh tokens and secure sessions.
 */
export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  // Phase 10: Centralized Token Management
  const token = typeof window !== 'undefined' ? localStorage.getItem('os_token') : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
    
    if (response.status === 401 || response.status === 403) {
      // Phase 11: Security Boundary - Auto logout on token expiration
      if (typeof window !== 'undefined') {
        localStorage.removeItem('os_token');
        window.location.href = '/admin'; 
      }
      throw new Error("Authentication revoked.");
    }

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'API Request Failed');
    
    return data;
  } catch (error) {
    console.error(`[API Error] ${endpoint}:`, error);
    throw error;
  }
};