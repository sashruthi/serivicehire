export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Lost';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  source: string | null;
  status: LeadStatus;
  notes: string | null;
  assignedTo: number | null;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface LeadFilters {
  status?: string;
  source?: string;
  search?: string;
  sort?: 'latest' | 'oldest';
  page?: number;
  limit?: number;
}

export interface LeadStats {
  New: number;
  Contacted: number;
  Qualified: number;
  Lost: number;
  total: number;
}

export interface AuthTokenPayload {
  token: string;
  user: User;
}

export interface LeadFormData {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source?: string;
  status?: LeadStatus;
  notes?: string;
}
