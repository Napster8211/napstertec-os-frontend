import type { SystemRole, User } from '../types';

export const ROLE_LABELS: Record<SystemRole, string> = {
  FOUNDER_CEO: 'Founder and Group CEO',
  FOUNDER_CTO: 'Co-founder / CTO',
  FOUNDER_COO: 'Co-founder / COO',
  FOUNDER_CFO: 'Co-founder / CFO',
  FOUNDER_CCO: 'Co-founder / CCO',
  EXECUTIVE_TECHNICAL_DIRECTOR: 'Executive Technical Director',
  BUSINESS_DEVELOPMENT: 'Business Development',
  MARKETING: 'Marketing',
  ENGINEER: 'Engineer',
  CLIENT: 'Client',
};

export const ADMIN_DASHBOARD = '/admin/dashboard';
export const ADMIN_ANALYTICS = '/admin/analytics';
export const ADMIN_OPERATIONS = '/admin/operations';
export const ADMIN_CRM = '/admin/crm';
export const ADMIN_CLIENTS = '/admin/clients';
export const ADMIN_CONTRACTS = '/admin/contracts';
export const ADMIN_INVOICES = '/admin/invoices';
export const ADMIN_PROJECTS = '/admin/projects';
export const ADMIN_PORTFOLIO = '/admin/portfolio';
export const ADMIN_DEPLOYMENTS = '/admin/deployments';
export const ADMIN_SUPPORT = '/admin/support';
export const ADMIN_MESSAGES = '/admin/messages';
export const ADMIN_MEETINGS = '/admin/meetings';
export const ADMIN_TEAM = '/admin/team';
export const ADMIN_AUDIT = '/admin/audit';
export const ADMIN_SECURITY = '/admin/security';
export const ADMIN_SETTINGS = '/admin/settings';

export const ALL_ADMIN_PATHS: readonly string[] = [
  ADMIN_DASHBOARD,
  ADMIN_ANALYTICS,
  ADMIN_OPERATIONS,
  ADMIN_CRM,
  ADMIN_CLIENTS,
  ADMIN_CONTRACTS,
  ADMIN_INVOICES,
  ADMIN_PROJECTS,
  ADMIN_PORTFOLIO,
  ADMIN_DEPLOYMENTS,
  ADMIN_SUPPORT,
  ADMIN_MESSAGES,
  ADMIN_MEETINGS,
  ADMIN_TEAM,
  ADMIN_AUDIT,
  ADMIN_SECURITY,
  ADMIN_SETTINGS,
];

export const ROLE_ADMIN_PATHS: Record<SystemRole, readonly string[]> = {
  FOUNDER_CEO: ALL_ADMIN_PATHS,
  FOUNDER_CTO: ALL_ADMIN_PATHS,
  FOUNDER_COO: [
    ADMIN_DASHBOARD,
    ADMIN_ANALYTICS,
    ADMIN_OPERATIONS,
    ADMIN_PROJECTS,
    ADMIN_CLIENTS,
    ADMIN_SUPPORT,
    ADMIN_MESSAGES,
    ADMIN_MEETINGS,
  ],
  FOUNDER_CFO: [
    ADMIN_DASHBOARD,
    ADMIN_ANALYTICS,
    ADMIN_CLIENTS,
    ADMIN_CONTRACTS,
    ADMIN_INVOICES,
  ],
  FOUNDER_CCO: [
    ADMIN_DASHBOARD,
    ADMIN_CRM,
    ADMIN_CLIENTS,
    ADMIN_CONTRACTS,
    ADMIN_SUPPORT,
    ADMIN_MESSAGES,
    ADMIN_MEETINGS,
  ],
  EXECUTIVE_TECHNICAL_DIRECTOR: ALL_ADMIN_PATHS,
  BUSINESS_DEVELOPMENT: [
    ADMIN_DASHBOARD,
    ADMIN_CRM,
    ADMIN_CLIENTS,
    ADMIN_CONTRACTS,
    ADMIN_INVOICES,
    ADMIN_SUPPORT,
  ],
  MARKETING: [ADMIN_DASHBOARD, ADMIN_ANALYTICS],
  ENGINEER: [ADMIN_DASHBOARD, ADMIN_PROJECTS, ADMIN_SUPPORT, ADMIN_MESSAGES, ADMIN_MEETINGS],
  CLIENT: [],
};

export const TEAM_ROLE_OPTIONS: readonly SystemRole[] = [
  'FOUNDER_CEO',
  'FOUNDER_CTO',
  'FOUNDER_COO',
  'FOUNDER_CFO',
  'FOUNDER_CCO',
  'EXECUTIVE_TECHNICAL_DIRECTOR',
  'BUSINESS_DEVELOPMENT',
  'MARKETING',
  'ENGINEER',
];

export function isSystemRole(role: string): role is SystemRole {
  return role in ROLE_LABELS;
}

const titleCase = (role: string) =>
  role.includes('_') || role === role.toUpperCase()
    ? role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
    : role;

export function getRoleLabel(role: string): string {
  return isSystemRole(role) ? ROLE_LABELS[role] : titleCase(role);
}

// Public title shown on the About page. The founder title is fixed to the approved one,
// even if the backend returns an older siteTitle value for FOUNDER_CEO.
export function getPublicTitle(member: { role?: string | null; siteTitle?: string | null }): string {
  if (member.role === 'FOUNDER_CEO') return ROLE_LABELS.FOUNDER_CEO;
  return member.siteTitle?.trim() || getRoleLabel(member.role || '');
}

export function isAdminPathAllowed(role: SystemRole, pathname: string): boolean {
  if (role === 'CLIENT') return false;
  if (pathname === '/admin') return true;
  return ROLE_ADMIN_PATHS[role].some(
    path => pathname === path || pathname.startsWith(`${path}/`)
  );
}

// Roles that may write finance records, used only when /auth/me sends no permissions list.
export const FINANCE_WRITE_ROLES: readonly SystemRole[] = [
  'FOUNDER_CEO',
  'FOUNDER_CTO',
  'FOUNDER_CFO',
  'FOUNDER_CCO',
  'EXECUTIVE_TECHNICAL_DIRECTOR',
  'BUSINESS_DEVELOPMENT',
];

export function hasAdminPermission(
  user: Pick<User, 'role' | 'permissions'> | null | undefined,
  permission: string
): boolean {
  if (!user) return false;
  if (Array.isArray(user.permissions)) return user.permissions.includes(permission);
  if (permission === 'manage_finance') return FINANCE_WRITE_ROLES.includes(user.role);
  return false;
}

export function canManageFinance(
  user: Pick<User, 'role' | 'permissions'> | null | undefined
): boolean {
  return hasAdminPermission(user, 'manage_finance');
}
