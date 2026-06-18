// src/types/index.ts

export type SystemRole = 'EXECUTIVE_TECHNICAL_DIRECTOR' | 'BUSINESS_DEVELOPMENT' | 'MARKETING' | 'ENGINEER' | 'CLIENT';
export type ProjectStatus = 'PLANNING' | 'DEVELOPMENT' | 'TESTING' | 'DEPLOYED' | 'MAINTENANCE';
export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'DRAFT' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: SystemRole;
}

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

export interface Invoice {
  id: string;
  number: string;
  date: string;
  due: string;
  amount: string;
  status: InvoiceStatus;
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
  status: ProjectStatus;
  progress: number;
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