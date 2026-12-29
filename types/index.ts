// frontend/types/index.ts

// ==========================================
// RBAC & SYSTEM TYPES
// ==========================================
export type SystemRole = 
  | 'EXECUTIVE_TECHNICAL_DIRECTOR' 
  | 'BUSINESS_DEVELOPMENT' 
  | 'MARKETING' 
  | 'ENGINEER' 
  | 'CLIENT';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: SystemRole;
  isActive?: boolean; // Added for Admin team management
}

// ==========================================
// CRM & CLIENT LIFECYCLE
// ==========================================
export type LeadStage = 
  | 'NEW_LEAD' 
  | 'CONTACTED' 
  | 'DISCOVERY_CALL' 
  | 'DEMO_SCHEDULED' 
  | 'PROPOSAL_SENT' 
  | 'NEGOTIATION' 
  | 'CLOSED_WON' 
  | 'REJECTED';

export interface Lead {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  stage: LeadStage;
  estimatedValue: number;
  assignedOfficerId: string;
  createdAt: string;
}

export interface Client {
  id: string;
  fullName: string;
  email: string;
  role: SystemRole;
  isActive: boolean;
  createdAt: string;
  profileImage?: string | null;
}

// ==========================================
// DELIVERY & OPERATIONS
// ==========================================
export type ProjectStatus = 'PLANNING' | 'DEVELOPMENT' | 'TESTING' | 'DEPLOYED' | 'MAINTENANCE';

export interface TeamMember {
  id: string;
  fullName: string;
  role: string;
  status?: 'ONLINE' | 'AWAY' | 'BUSY' | 'OFFLINE';
}

export interface Milestone {
  id: string;
  title: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  date: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  uploader: string;
  date: string;
  size: string;
  version: string;
  url?: string;
}

export interface Message {
  id: string;
  type: 'SYSTEM' | 'TEAM' | 'CLIENT';
  sender?: string;
  role?: string;
  content: string;
  timestamp: string;
  status?: 'SENT' | 'DELIVERED' | 'SEEN';
}

export interface Project {
  id: string;
  title: string;
  description: string;
  clientId?: string; // Added for Admin CRM mapping
  status: ProjectStatus;
  progress: number;
  deadline?: string; // Added for Admin Operations Center
  deploymentUrl?: string; // Added for Admin Project Workspace
  repositoryUrl?: string; // Added for Admin Project Workspace
  lead?: { companyName: string; contactPerson: string };
  team: TeamMember[];
  milestones: Milestone[];
  documents: Document[];
  invoices: Invoice[];
  messages: Message[];
  gallery: any[];
  meetings: any[];
  activities: any[];
}

// ==========================================
// SUPPORT CENTER
// ==========================================
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CLIENT' | 'RESOLVED';
export type TicketPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string;
  type: 'PUBLIC' | 'INTERNAL';
  content: string;
  createdAt: string;
  sender?: { fullName: string; role: string };
}

export interface SupportTicket {
  id: string;
  subject: string;
  description?: string;
  clientId: string;
  projectId: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedStaffId?: string;
  createdAt: string;
  client?: { fullName: string; email: string };
  project?: { title: string };
  messages?: TicketMessage[];
}

// ==========================================
// FINANCIALS
// ==========================================
export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'DRAFT' | 'CANCELLED';

export interface Invoice {
  id: string;
  clientId?: string; // Added for Admin CRM mapping
  projectId?: string; // Added for Admin CRM mapping
  number: string;
  date: string;
  due: string;
  amount: string;
  status: InvoiceStatus;
}