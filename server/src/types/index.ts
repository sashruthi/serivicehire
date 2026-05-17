import { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { Request } from 'express';
import { leadsTable, usersTable } from '../db/schema.js';

// ── Table-derived types ────────────────────────────────────────────────────────

export type User = InferSelectModel<typeof usersTable>;
export type NewUser = InferInsertModel<typeof usersTable>;

export type Lead = InferSelectModel<typeof leadsTable>;
export type NewLead = InferInsertModel<typeof leadsTable>;

export type SafeUser = Omit<User, 'passwordHash'>;

// ── Auth ───────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  id: number;
  role: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// ── API response shapes ────────────────────────────────────────────────────────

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

// ── Lead-specific helpers ──────────────────────────────────────────────────────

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
  user: SafeUser;
}
