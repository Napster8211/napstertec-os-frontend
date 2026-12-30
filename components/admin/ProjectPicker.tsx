"use client";

import { FolderGit2 } from 'lucide-react';
import type { AdminProjectOption } from '../../hooks/useAdminProjectSelection';

interface ProjectPickerProps {
  projects: AdminProjectOption[];
  selectedProjectId: string | null;
  onSelect: (id: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export default function ProjectPicker({
  projects,
  selectedProjectId,
  onSelect,
  isLoading = false,
  disabled = false,
}: ProjectPickerProps) {
  const isEmpty = projects.length === 0;

  return (
    <div className="flex items-center gap-2">
      <FolderGit2 size={16} className="text-slate-500 shrink-0" />
      <label htmlFor="project-picker" className="sr-only">
        Select client project
      </label>
      <select
        id="project-picker"
        value={selectedProjectId || ''}
        onChange={e => onSelect(e.target.value)}
        disabled={isLoading || disabled || isEmpty}
        className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white focus:border-blue-500 outline-none min-w-56 max-w-80 disabled:opacity-60 cursor-pointer"
      >
        {isLoading && projects.length === 0 && <option value="">Loading projects...</option>}
        {!isLoading && isEmpty && <option value="">No projects available</option>}
        {projects.map(project => (
          <option key={project.id} value={project.id} className="bg-slate-900 text-white">
            {project.title}
            {project.lead?.companyName ? ` — ${project.lead.companyName}` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
