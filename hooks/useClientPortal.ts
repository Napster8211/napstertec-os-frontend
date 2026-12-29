// frontend/hooks/useClientPortal.ts
import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/apiClient';
import { User, Project } from '../types';

export const useClientPortal = () => {
  const [user, setUser] = useState<User | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    try {
      const projectData = await apiClient('/client/project');
      const raw = projectData?.project;
      if (!raw) {
        setProject(null);
        return;
      }
      setProject({
        ...raw,
        milestones: raw.milestones || [],
        documents: raw.documents || [],
        invoices: raw.invoices || [],
        meetings: raw.meetings || [],
        team: raw.team || [],
        activities: raw.activities || [],
        messages: raw.messages || [],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      const isNoProject = /HTTP Error: 404\b/i.test(message) || /no project|not linked/i.test(message);
      if (isNoProject) {
        setProject(null);
        return;
      }
      throw err;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchTelemetry = async () => {
      try {
        setIsLoading(true);
        const authData = await apiClient('/auth/me');
        if (authData?.user?.role !== 'CLIENT') throw new Error('Restricted Access');
        if (cancelled) return;
        setUser(authData.user);

        try {
          await loadProject();
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Failed to load your project.');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to establish secure connection.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchTelemetry();
    return () => {
      cancelled = true;
    };
  }, [loadProject]);

  const refreshProject = useCallback(async () => {
    await loadProject();
  }, [loadProject]);

  return { user, project, isLoading, error, refreshProject };
};
