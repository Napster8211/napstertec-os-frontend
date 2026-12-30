"use client";

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FolderGit2,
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
  AdminInvoice,
  AdminInvoiceStatus,
  INVOICE_STATUS_OPTIONS,
  financeErrorMessage,
  formatFinanceDate,
  formatGhs,
  invoiceStatusColor,
  projectClientName,
  projectTitle,
} from '../../../lib/finance';

interface ProjectOption {
  id: string;
  title: string;
  lead?: { companyName?: string | null } | null;
}

interface InvoiceFormState {
  projectId: string;
  amount: string;
  dueDate: string;
  issueDate: string;
  pdfUrl: string;
}

const emptyInvoiceForm: InvoiceFormState = {
  projectId: '',
  amount: '',
  dueDate: '',
  issueDate: '',
  pdfUrl: '',
};

const fieldClass =
  'w-full bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm text-white focus:border-blue-500 outline-none';

export default function InvoicesModule() {
  const [invoices, setInvoices] = useState<AdminInvoice[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<InvoiceFormState>(emptyInvoiceForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canWrite = canManageFinance(user);

  const loadInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient('/invoices');
      setInvoices(Array.isArray(data?.invoices) ? data.invoices : []);
    } catch (err: unknown) {
      const message = financeErrorMessage(err, 'Could not load invoices. Please try again.');
      setError(message);
      setInvoices([]);
      toast.error('Could not load invoices', { description: message });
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
    loadInvoices();
    loadProjects();
  }, [loadInvoices, loadProjects]);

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
    setForm({ ...emptyInvoiceForm, projectId: projects[0]?.id || '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const amountValue = Number(form.amount);
    const pdfUrl = form.pdfUrl.trim();

    if (!form.projectId) {
      toast.error('Project required', { description: 'Choose the project this invoice belongs to.' });
      return;
    }
    if (!form.amount.trim() || !Number.isFinite(amountValue) || amountValue < 0) {
      toast.error('Invalid amount', { description: 'Enter a valid amount in GHS.' });
      return;
    }
    if (!form.dueDate) {
      toast.error('Due date required', { description: 'Choose the payment due date.' });
      return;
    }
    if (pdfUrl && !/^https?:\/\//i.test(pdfUrl)) {
      toast.error('Invalid PDF URL', { description: 'The PDF URL must start with http:// or https://.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        projectId: form.projectId,
        amount: amountValue,
        dueDate: form.dueDate,
      };
      if (form.issueDate) payload.issueDate = form.issueDate;
      if (pdfUrl) payload.pdfUrl = pdfUrl;

      const data = await apiClient('/invoices', { method: 'POST', data: payload });
      const created: AdminInvoice | undefined = data?.invoice;
      if (created) setInvoices(prev => [created, ...prev]);
      toast.success('Invoice created', {
        description: `${created?.invoiceNumber || 'Invoice'} is now on record.`,
      });
      setIsModalOpen(false);
    } catch (err: unknown) {
      toast.error('Could not create invoice', {
        description: financeErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateInvoiceStatus = async (invoice: AdminInvoice, status: AdminInvoiceStatus) => {
    if (!canWrite || pendingId) return;
    setPendingId(invoice.id);
    try {
      const data = await apiClient(`/invoices/${invoice.id}`, {
        method: 'PATCH',
        data: { status },
      });
      const updated: AdminInvoice | undefined = data?.invoice;
      setInvoices(prev =>
        prev.map(inv => (inv.id === invoice.id ? updated || { ...inv, status } : inv))
      );
      toast.success('Invoice updated', {
        description: `${invoice.invoiceNumber} is now ${String(updated?.status || status).toLowerCase()}.`,
      });
    } catch (err: unknown) {
      toast.error('Could not update invoice', {
        description: financeErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (invoice: AdminInvoice) => {
    if (!canWrite || pendingId) return;
    if (!window.confirm(`Delete invoice ${invoice.invoiceNumber}? This cannot be undone.`)) return;
    setPendingId(invoice.id);
    try {
      await apiClient(`/invoices/${invoice.id}`, { method: 'DELETE' });
      setInvoices(prev => prev.filter(inv => inv.id !== invoice.id));
      toast.success('Invoice deleted', {
        description: `${invoice.invoiceNumber} was removed.`,
      });
    } catch (err: unknown) {
      toast.error('Delete failed', {
        description: financeErrorMessage(err, 'Could not delete this invoice.'),
      });
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex flex-wrap items-center gap-3">
              <CreditCard className="text-emerald-500" size={28} /> Financial Center
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Track client invoices, payment status, due dates, and invoice PDFs.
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
              <Plus size={18} /> New Invoice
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
              onClick={loadInvoices}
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
        ) : !error && invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 text-center bg-slate-900/20">
            <CreditCard size={40} className="mb-4 opacity-30" />
            <p className="text-sm font-medium text-slate-300">No invoices yet</p>
            <p className="text-xs text-slate-500 mt-1">
              {canWrite ? 'Use New Invoice to add the first client invoice.' : 'Invoices will appear here when they are created.'}
            </p>
          </div>
        ) : !error ? (
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] text-left text-sm text-slate-400">
                <thead className="bg-slate-950/50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-800/80">
                  <tr>
                    <th className="px-5 py-4">Invoice</th>
                    <th className="px-5 py-4">Client</th>
                    <th className="px-5 py-4">Project</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Issued</th>
                    <th className="px-5 py-4">Due</th>
                    {canWrite && <th className="px-5 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {invoices.map(invoice => {
                    const client = projectClientName(invoice.project);
                    const projectName = projectTitle(invoice.project);
                    const rawStatus = String(invoice.status || 'PENDING').toUpperCase();
                    const isOverdue = invoice.overdue === true || rawStatus === 'OVERDUE';
                    const badgeStatus = isOverdue ? 'OVERDUE' : rawStatus;
                    const selectStatus = (INVOICE_STATUS_OPTIONS.includes(rawStatus as AdminInvoiceStatus)
                      ? rawStatus
                      : 'PENDING') as AdminInvoiceStatus;
                    const isBusy = pendingId === invoice.id;

                    return (
                      <tr key={invoice.id} className="hover:bg-slate-800/20 transition-colors align-top">
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-blue-300 break-all">{invoice.invoiceNumber}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <Building2 size={13} className="mt-0.5 shrink-0 text-slate-500" />
                            <span className="break-words">{client || '—'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <FolderGit2 size={13} className="mt-0.5 shrink-0 text-slate-500" />
                            <span className="break-words">{projectName || '—'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-bold text-emerald-400 whitespace-nowrap">
                          {formatGhs(invoice.amount)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-block px-2 py-1 rounded text-[10px] font-bold tracking-wider border ${invoiceStatusColor(badgeStatus)}`}>
                            {badgeStatus}
                          </span>
                          {isOverdue && (
                            <div className="mt-1 text-[10px] font-bold text-rose-400">Payment overdue</div>
                          )}
                          {canWrite && (
                            <select
                              value={selectStatus}
                              onChange={e => updateInvoiceStatus(invoice, e.target.value as AdminInvoiceStatus)}
                              disabled={isBusy || !!pendingId}
                              aria-label={`Change status for ${invoice.invoiceNumber}`}
                              className="mt-2 block w-full min-w-[110px] bg-slate-900 border border-slate-800 rounded-md px-2 py-1.5 text-xs text-slate-200 focus:border-blue-500 outline-none disabled:opacity-50 cursor-pointer"
                            >
                              {INVOICE_STATUS_OPTIONS.map(option => (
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
                            {formatFinanceDate(invoice.issueDate) || '—'}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap">
                          <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-rose-400 font-bold' : 'text-slate-300'}`}>
                            <Calendar size={12} className={isOverdue ? 'text-rose-400' : 'text-slate-500'} />
                            {formatFinanceDate(invoice.dueDate) || '—'}
                          </div>
                        </td>
                        {canWrite && (
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2 flex-wrap">
                              {invoice.pdfUrl && (
                                <a
                                  href={invoice.pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Open invoice PDF"
                                  aria-label={`Open PDF for ${invoice.invoiceNumber}`}
                                  className="p-2 text-slate-400 hover:text-blue-400 bg-slate-950 rounded-lg border border-slate-800 transition-colors"
                                >
                                  <ExternalLink size={14} />
                                </a>
                              )}
                              {rawStatus !== 'PAID' && (
                                <button
                                  type="button"
                                  onClick={() => updateInvoiceStatus(invoice, 'PAID')}
                                  disabled={isBusy || !!pendingId}
                                  title="Mark as paid"
                                  aria-label={`Mark ${invoice.invoiceNumber} as paid`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                                >
                                  <CheckCircle2 size={13} /> Mark as paid
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(invoice)}
                                disabled={isBusy || !!pendingId}
                                title="Delete invoice"
                                aria-label={`Delete ${invoice.invoiceNumber}`}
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
              <h2 className="text-lg font-bold text-white tracking-tight">New Invoice</h2>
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
              <div>
                <label htmlFor="invoice-project" className="block text-xs font-medium text-slate-400 mb-1">Project</label>
                <select
                  id="invoice-project"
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
                  <p className="mt-1 text-[11px] text-amber-400">Create a project before adding an invoice.</p>
                )}
              </div>

              <div>
                <label htmlFor="invoice-amount" className="block text-xs font-medium text-slate-400 mb-1">Amount (GHS)</label>
                <input
                  id="invoice-amount"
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="invoice-due" className="block text-xs font-medium text-slate-400 mb-1">Due date</label>
                  <input
                    id="invoice-due"
                    required
                    type="date"
                    value={form.dueDate}
                    onChange={e => setForm({ ...form, dueDate: e.target.value })}
                    className={`${fieldClass} [color-scheme:dark]`}
                  />
                </div>
                <div>
                  <label htmlFor="invoice-issue" className="block text-xs font-medium text-slate-400 mb-1">Issue date (optional)</label>
                  <input
                    id="invoice-issue"
                    type="date"
                    value={form.issueDate}
                    onChange={e => setForm({ ...form, issueDate: e.target.value })}
                    className={`${fieldClass} [color-scheme:dark]`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="invoice-pdf" className="block text-xs font-medium text-slate-400 mb-1">PDF URL (optional)</label>
                <input
                  id="invoice-pdf"
                  type="url"
                  placeholder="https://..."
                  value={form.pdfUrl}
                  onChange={e => setForm({ ...form, pdfUrl: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <p className="text-[11px] text-slate-500">
                The invoice number is generated automatically. New invoices start as PENDING.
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
                  disabled={isSubmitting || projects.length === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-md flex justify-center items-center transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Create invoice'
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
