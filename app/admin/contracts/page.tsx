"use client";

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  Edit2,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../services/apiClient';
import { authService } from '../../../services/authService';
import { canManageFinance } from '../../../lib/roles';
import { User } from '../../../types';
import {
  AdminContract,
  CONTRACT_STATUS_OPTIONS,
  ContractStatus,
  contractStatusColor,
  financeErrorMessage,
  formatFinanceDate,
  formatGhs,
  projectClientName,
  projectContactName,
  projectTitle,
  toDateInput,
} from '../../../lib/finance';

interface ProjectOption {
  id: string;
  title: string;
  lead?: { companyName?: string | null } | null;
}

interface ContractFormState {
  projectId: string;
  title: string;
  summary: string;
  amount: string;
  status: ContractStatus;
  startDate: string;
  endDate: string;
  documentUrl: string;
}

const emptyContractForm: ContractFormState = {
  projectId: '',
  title: '',
  summary: '',
  amount: '',
  status: 'DRAFT',
  startDate: '',
  endDate: '',
  documentUrl: '',
};

const fieldClass =
  'w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none';

export default function ContractsModule() {
  const [contracts, setContracts] = useState<AdminContract[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [editingContract, setEditingContract] = useState<AdminContract | null>(null);
  const [form, setForm] = useState<ContractFormState>(emptyContractForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canWrite = canManageFinance(user);

  const loadContracts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient('/contracts');
      setContracts(Array.isArray(data?.contracts) ? data.contracts : []);
    } catch (err: unknown) {
      const message = financeErrorMessage(err, 'Could not load contracts. Please try again.');
      setError(message);
      setContracts([]);
      toast.error('Could not load contracts', { description: message });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const data = await apiClient('/projects');
      const list: ProjectOption[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.projects)
          ? data.projects
          : [];
      setProjects(list);
    } catch (err: unknown) {
      setProjects([]);
      toast.error('Could not load projects', {
        description: financeErrorMessage(err, 'The project picker is not available.'),
      });
    }
  }, []);

  useEffect(() => {
    loadContracts();
    loadProjects();
  }, [loadContracts, loadProjects]);

  useEffect(() => {
    let cancelled = false;
    authService
      .getCurrentUser()
      .then(fetched => {
        if (!cancelled) setUser(fetched);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openCreateModal = () => {
    setModalMode('CREATE');
    setEditingContract(null);
    setForm({ ...emptyContractForm, projectId: projects[0]?.id || '' });
    setIsModalOpen(true);
  };

  const openEditModal = (contract: AdminContract) => {
    setModalMode('EDIT');
    setEditingContract(contract);
    setForm({
      projectId: contract.project?.id || '',
      title: contract.title || '',
      summary: contract.summary || '',
      amount: String(contract.amount ?? ''),
      status: (CONTRACT_STATUS_OPTIONS.includes(contract.status as ContractStatus)
        ? contract.status
        : 'DRAFT') as ContractStatus,
      startDate: toDateInput(contract.startDate),
      endDate: toDateInput(contract.endDate),
      documentUrl: contract.documentUrl || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const title = form.title.trim();
    const amountValue = Number(form.amount);
    const documentUrl = form.documentUrl.trim();

    if (!title) {
      toast.error('Title is required', { description: 'Enter a contract title.' });
      return;
    }
    if (!form.amount.trim() || !Number.isFinite(amountValue) || amountValue < 0) {
      toast.error('Invalid amount', { description: 'Enter a valid amount in GHS.' });
      return;
    }
    if (documentUrl && !/^https?:\/\//i.test(documentUrl)) {
      toast.error('Invalid document URL', { description: 'The document URL must start with http:// or https://.' });
      return;
    }
    if (modalMode === 'CREATE' && !form.projectId) {
      toast.error('Project required', { description: 'Choose the project this contract belongs to.' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (modalMode === 'CREATE') {
        const payload: Record<string, unknown> = {
          projectId: form.projectId,
          title,
          amount: amountValue,
          status: form.status,
        };
        if (form.summary.trim()) payload.summary = form.summary.trim();
        if (form.startDate) payload.startDate = form.startDate;
        if (form.endDate) payload.endDate = form.endDate;
        if (documentUrl) payload.documentUrl = documentUrl;

        const data = await apiClient('/contracts', { method: 'POST', data: payload });
        const created: AdminContract | undefined = data?.contract;
        if (created) setContracts(prev => [created, ...prev]);
        toast.success('Contract created', {
          description: `${created?.contractNumber || title} is now on record.`,
        });
      } else if (editingContract) {
        const data = await apiClient(`/contracts/${editingContract.id}`, {
          method: 'PATCH',
          data: {
            title,
            summary: form.summary.trim() || null,
            amount: amountValue,
            status: form.status,
            startDate: form.startDate || null,
            endDate: form.endDate || null,
            documentUrl: documentUrl || null,
          },
        });
        const updated: AdminContract | undefined = data?.contract;
        if (updated) {
          setContracts(prev => prev.map(c => (c.id === updated.id ? updated : c)));
        }
        toast.success('Contract updated', {
          description: `${updated?.contractNumber || editingContract.contractNumber} was saved.`,
        });
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      toast.error(modalMode === 'CREATE' ? 'Could not create contract' : 'Could not update contract', {
        description: financeErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (contract: AdminContract, status: ContractStatus) => {
    if (!canWrite || pendingId || status === contract.status) return;
    setPendingId(contract.id);
    try {
      const data = await apiClient(`/contracts/${contract.id}`, {
        method: 'PATCH',
        data: { status },
      });
      const updated: AdminContract | undefined = data?.contract;
      setContracts(prev =>
        prev.map(c => (c.id === contract.id ? updated || { ...c, status } : c))
      );
      toast.success('Contract status updated', {
        description: `${contract.contractNumber} is now ${(updated?.status || status).toLowerCase()}.`,
      });
    } catch (err: unknown) {
      toast.error('Could not update status', {
        description: financeErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (contract: AdminContract) => {
    if (!canWrite || pendingId) return;
    if (!window.confirm(`Delete contract ${contract.contractNumber}? This cannot be undone.`)) return;
    setPendingId(contract.id);
    try {
      await apiClient(`/contracts/${contract.id}`, { method: 'DELETE' });
      setContracts(prev => prev.filter(c => c.id !== contract.id));
      toast.success('Contract deleted', {
        description: `${contract.contractNumber} was removed.`,
      });
    } catch (err: unknown) {
      toast.error('Delete failed', {
        description: financeErrorMessage(err, 'Could not delete this contract.'),
      });
    } finally {
      setPendingId(null);
    }
  };

  const editingProjectLabel = editingContract?.project
    ? [projectTitle(editingContract.project), projectClientName(editingContract.project)]
        .filter(Boolean)
        .join(' — ')
    : '';

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <Briefcase className="text-blue-500" size={28} /> Legal &amp; Contracts
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Track client agreements, contract values, status, and signed documents.
            </p>
            {user && !canWrite && (
              <span className="inline-block mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-900 border border-slate-800 px-2 py-1 rounded">
                Read-only access
              </span>
            )}
          </div>
          {canWrite && (
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-colors w-full sm:w-auto"
            >
              <Plus size={18} /> New Contract
            </button>
          )}
        </div>

        {error && !isLoading && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <div className="flex items-start gap-2 min-w-0">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
            <button
              type="button"
              onClick={loadContracts}
              className="flex items-center justify-center gap-2 shrink-0 px-3 py-1.5 text-xs font-bold text-rose-200 bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 rounded-lg transition-colors"
            >
              <RefreshCw size={13} /> Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex h-[50vh] items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : !error && contracts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 text-center bg-slate-900/20">
            <Briefcase size={40} className="mb-4 opacity-30" />
            <p className="text-sm font-medium text-slate-300">No contracts yet</p>
            <p className="text-xs text-slate-500 mt-1">
              {canWrite ? 'Use New Contract to add the first client agreement.' : 'Contracts will appear here when they are created.'}
            </p>
          </div>
        ) : !error ? (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm text-slate-400">
                <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
                  <tr>
                    <th className="px-5 py-4">Contract</th>
                    <th className="px-5 py-4">Client</th>
                    <th className="px-5 py-4">Value</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Term</th>
                    <th className="px-5 py-4">Document</th>
                    {canWrite && <th className="px-5 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {contracts.map(contract => {
                    const client = projectClientName(contract.project);
                    const contact = projectContactName(contract.project);
                    const projectName = projectTitle(contract.project);
                    const status = String(contract.status || 'DRAFT').toUpperCase();
                    const isBusy = pendingId === contract.id;

                    return (
                      <tr key={contract.id} className="hover:bg-slate-800/20 transition-colors align-top">
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-blue-300 break-all">{contract.contractNumber}</div>
                          <div className="mt-1 flex items-start gap-1.5 text-slate-200 font-medium">
                            <FileText size={13} className="mt-0.5 shrink-0 text-slate-500" />
                            <span className="break-words">{contract.title}</span>
                          </div>
                          {contract.summary && (
                            <p className="mt-1 text-xs text-slate-500 line-clamp-2 max-w-xs">{contract.summary}</p>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <Building2 size={13} className="mt-0.5 shrink-0 text-slate-500" />
                            <span className="break-words">{client || '—'}</span>
                          </div>
                          {contact && <div className="mt-1 text-xs text-slate-500">{contact}</div>}
                          {projectName && <div className="mt-1 text-xs text-slate-500">{projectName}</div>}
                        </td>
                        <td className="px-5 py-4 font-bold text-emerald-400 whitespace-nowrap">
                          {formatGhs(contract.amount)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-block px-2 py-1 rounded text-[10px] font-bold tracking-wider border ${contractStatusColor(status)}`}>
                            {status}
                          </span>
                          {canWrite && (
                            <select
                              value={status}
                              onChange={e => handleStatusChange(contract, e.target.value as ContractStatus)}
                              disabled={isBusy || !!pendingId}
                              aria-label={`Change status for ${contract.contractNumber}`}
                              className="mt-2 block w-full min-w-[120px] bg-slate-900 border border-slate-800 rounded-md px-2 py-1.5 text-xs text-slate-200 focus:border-blue-500 outline-none disabled:opacity-50 cursor-pointer"
                            >
                              {CONTRACT_STATUS_OPTIONS.map(option => (
                                <option key={option} value={option} className="bg-slate-900 text-white">
                                  {option}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <Calendar size={12} className="text-slate-500" />
                            {formatFinanceDate(contract.startDate) || '—'}
                          </div>
                          <div className="mt-1 text-slate-500">
                            to {formatFinanceDate(contract.endDate) || '—'}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {contract.documentUrl ? (
                            <a
                              href={contract.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300"
                            >
                              View document <ExternalLink size={12} />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-600">—</span>
                          )}
                        </td>
                        {canWrite && (
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(contract)}
                                disabled={!!pendingId}
                                title="Edit contract"
                                aria-label={`Edit ${contract.contractNumber}`}
                                className="p-2 text-slate-400 hover:text-blue-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors disabled:opacity-50"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(contract)}
                                disabled={!!pendingId}
                                title="Delete contract"
                                aria-label={`Delete ${contract.contractNumber}`}
                                className="p-2 text-slate-400 hover:text-rose-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors disabled:opacity-50"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#020617] border border-slate-800 p-4 sm:p-6 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6 gap-3">
              <h2 className="text-lg font-bold text-white tracking-tight">
                {modalMode === 'CREATE' ? 'New Contract' : `Edit ${editingContract?.contractNumber || 'Contract'}`}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close form"
                className="text-slate-500 hover:text-white shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {modalMode === 'CREATE' ? (
                <div>
                  <label htmlFor="contract-project" className="block text-xs font-medium text-slate-400 mb-1">Project</label>
                  <select
                    id="contract-project"
                    required
                    value={form.projectId}
                    onChange={e => setForm({ ...form, projectId: e.target.value })}
                    disabled={projects.length === 0 || isSubmitting}
                    className={`${fieldClass} disabled:opacity-60 cursor-pointer`}
                  >
                    {projects.length === 0 ? (
                      <option value="">No projects available</option>
                    ) : (
                      projects.map(project => (
                        <option key={project.id} value={project.id} className="bg-slate-900 text-white">
                          {project.title}
                          {project.lead?.companyName ? ` — ${project.lead.companyName}` : ''}
                        </option>
                      ))
                    )}
                  </select>
                  {projects.length === 0 && (
                    <p className="mt-1 text-[11px] text-amber-400">Create a project before adding a contract.</p>
                  )}
                </div>
              ) : (
                <div>
                  <p className="block text-xs font-medium text-slate-400 mb-1">Project</p>
                  <div className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm text-slate-300 break-words">
                    {editingProjectLabel || '—'}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">The project cannot be changed after creation.</p>
                </div>
              )}

              <div>
                <label htmlFor="contract-title" className="block text-xs font-medium text-slate-400 mb-1">Title</label>
                <input
                  id="contract-title"
                  required
                  type="text"
                  maxLength={500}
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="contract-summary" className="block text-xs font-medium text-slate-400 mb-1">Summary (optional)</label>
                <textarea
                  id="contract-summary"
                  rows={3}
                  value={form.summary}
                  onChange={e => setForm({ ...form, summary: e.target.value })}
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contract-amount" className="block text-xs font-medium text-slate-400 mb-1">Amount (GHS)</label>
                  <input
                    id="contract-amount"
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="contract-status" className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                  <select
                    id="contract-status"
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value as ContractStatus })}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    {CONTRACT_STATUS_OPTIONS.map(option => (
                      <option key={option} value={option} className="bg-slate-900 text-white">
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contract-start" className="block text-xs font-medium text-slate-400 mb-1">Start date (optional)</label>
                  <input
                    id="contract-start"
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className={`${fieldClass} [color-scheme:dark]`}
                  />
                </div>
                <div>
                  <label htmlFor="contract-end" className="block text-xs font-medium text-slate-400 mb-1">End date (optional)</label>
                  <input
                    id="contract-end"
                    type="date"
                    value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className={`${fieldClass} [color-scheme:dark]`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contract-document" className="block text-xs font-medium text-slate-400 mb-1">Document URL (optional)</label>
                <input
                  id="contract-document"
                  type="url"
                  placeholder="https://..."
                  value={form.documentUrl}
                  onChange={e => setForm({ ...form, documentUrl: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <p className="text-[11px] text-slate-500">
                The contract number is generated automatically when you create a contract.
              </p>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || (modalMode === 'CREATE' && projects.length === 0)}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-md flex justify-center items-center transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : modalMode === 'CREATE' ? (
                    'Create contract'
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
