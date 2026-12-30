"use client";

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { apiClient } from '../services/apiClient';

export interface AdminProjectOption {
  id: string;
  title: string;
  lead?: { companyName?: string } | null;
}

export function useAdminProjectSelection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectParam = searchParams.get('project');

  const [projects, setProjects] = useState<AdminProjectOption[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setIsLoadingProjects(true);
    setProjectsError(null);
    try {
      const data = await apiClient('/projects');
      const list: AdminProjectOption[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.projects)
          ? data.projects
          : [];
      setProjects(list);
    } catch (error: any) {
      setProjectsError(error?.message || 'Could not load projects. Please try again.');
      setProjects([]);
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (projects.length === 0) {
      setSelectedProjectId(null);
      return;
    }
    setSelectedProjectId(prev => {
      if (projectParam && projects.some(p => p.id === projectParam)) return projectParam;
      if (prev && projects.some(p => p.id === prev)) return prev;
      return projects[0].id;
    });
  }, [projects, projectParam]);

  const selectProject = (id: string) => {
    setSelectedProjectId(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set('project', id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId) || null;

  return {
    projects,
    selectedProject,
    selectedProjectId,
    selectProject,
    isLoadingProjects,
    projectsError,
    reloadProjects: loadProjects,
  };
}
