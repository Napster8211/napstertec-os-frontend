// frontend/hooks/useClientPortal.ts
import { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import { User, Project } from '../types';

export const useClientPortal = () => {
  const [user, setUser] = useState<User | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        setIsLoading(true);
        const authData = await apiClient('/auth/me');
        if (authData.user.role !== 'CLIENT') throw new Error("Restricted Access");
        setUser(authData.user);

        const projectData = await apiClient('/client/project');
        
        setProject({
          ...projectData.project,
          milestones: projectData.project.milestones || [],
          documents: projectData.project.documents || [],
          invoices: projectData.project.invoices || [],
          gallery: projectData.project.gallery || [],
          meetings: projectData.project.meetings || [],
          team: projectData.project.team || [],
          activities: projectData.project.activities || [],
          messages: projectData.project.messages || []
        });

      } catch (err: any) {
        setError(err.message || "Failed to establish secure connection.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTelemetry();
  }, []);

  return { user, project, isLoading, error };
};