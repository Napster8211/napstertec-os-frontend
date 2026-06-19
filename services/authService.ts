// frontend/services/authService.ts
import { apiClient } from './apiClient';
import { User, SystemRole } from '../types';

export const authService = {
  /**
   * Validates the current session and retrieves user telemetry
   */
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await apiClient('/auth/me');
      return response.user;
    } catch (error) {
      authService.terminateSession();
      throw error;
    }
  },

  /**
   * RBAC Engine: Checks if the current role has permission for a specific module
   */
  hasPermission: (userRole: SystemRole, requiredRoles: SystemRole[]): boolean => {
    if (userRole === 'EXECUTIVE_TECHNICAL_DIRECTOR') return true; // Master Override
    return requiredRoles.includes(userRole);
  },

  /**
   * Securely terminates the session and redirects
   */
  terminateSession: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('os_token');
      window.location.href = '/admin';
    }
  }
};