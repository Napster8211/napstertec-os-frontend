// Shared types, formatting and badge styles for the admin finance pages.

export type AdminInvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE';

export type ContractStatus = 'DRAFT' | 'SENT' | 'SIGNED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export const INVOICE_STATUS_OPTIONS: readonly AdminInvoiceStatus[] = ['PENDING', 'PAID', 'OVERDUE'];

export const CONTRACT_STATUS_OPTIONS: readonly ContractStatus[] = [
  'DRAFT',
  'SENT',
  'SIGNED',
  'ACTIVE',
  'COMPLETED',
  'CANCELLED',
];

export interface FinanceProject {
  id: string;
  title?: string | null;
  name?: string | null;
  companyName?: string | null;
  clientName?: string | null;
  lead?: { companyName?: string | null; contactPerson?: string | null; email?: string | null } | null;
}

export interface AdminInvoice {
  id: string;
  invoiceNumber: string;
  amount: number | string;
  status: AdminInvoiceStatus | string;
  overdue?: boolean;
  issueDate?: string | null;
  dueDate?: string | null;
  pdfUrl?: string | null;
  project?: FinanceProject | null;
  createdAt?: string;
}

export interface AdminContract {
  id: string;
  contractNumber: string;
  title: string;
  summary?: string | null;
  amount: number | string;
  status: ContractStatus | string;
  startDate?: string | null;
  endDate?: string | null;
  documentUrl?: string | null;
  project?: FinanceProject | null;
  createdAt?: string;
}

// Same GHS style used by the dashboard, CRM and analytics pages.
export function formatGhs(amount: string | number | null | undefined): string {
  const value = Number(amount);
  return `GHS ${(Number.isFinite(value) ? value : 0).toLocaleString()}`;
}

// Converts an ISO string or YYYY-MM-DD value to YYYY-MM-DD for date inputs.
export function toDateInput(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function formatFinanceDate(value?: string | null): string {
  const dateOnly = toDateInput(value);
  if (!dateOnly) return '';
  return new Date(`${dateOnly}T00:00:00Z`).toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function projectClientName(project?: FinanceProject | null): string {
  return project?.companyName || project?.lead?.companyName || '';
}

export function projectContactName(project?: FinanceProject | null): string {
  return project?.clientName || project?.lead?.contactPerson || '';
}

export function projectTitle(project?: FinanceProject | null): string {
  return project?.title || project?.name || '';
}

export function invoiceStatusColor(status: string): string {
  switch (status) {
    case 'PAID':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'OVERDUE':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    case 'PENDING':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
}

export function contractStatusColor(status: string): string {
  switch (status) {
    case 'SIGNED':
    case 'COMPLETED':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'ACTIVE':
      return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    case 'SENT':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'CANCELLED':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    case 'DRAFT':
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
}

// Reads an error message from an apiClient rejection without using `any`.
export function financeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
