import type {
  AuthTokenPayload,
  Lead,
  LeadFilters,
  LeadFormData,
  LeadStats,
  PaginatedResponse,
  User,
} from '../types';

const TOKEN_KEY = 'smart_leads_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseResponse<T>(res: Response): Promise<T> {
  const body = await res.json();
  if (!res.ok || !body.success) {
    const message = body.errors?.join(', ') || body.message || 'Request failed';
    if (res.status === 401) {
      clearToken();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    throw new Error(message);
  }
  return body.data as T;
}

function authHeaders(): HeadersInit {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export const api = {
  register: async (data: { name: string; email: string; password: string }) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return parseResponse<AuthTokenPayload>(res);
  },

  login: async (data: { email: string; password: string }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return parseResponse<AuthTokenPayload>(res);
  },

  me: async () => {
    const res = await fetch('/api/auth/me', { headers: authHeaders() });
    return parseResponse<User>(res);
  },

  getStats: async () => {
    const res = await fetch('/api/leads/stats', { headers: authHeaders() });
    return parseResponse<LeadStats>(res);
  },

  getLeads: async (filters: LeadFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));

    const res = await fetch(`/api/leads?${params}`, { headers: authHeaders() });
    const body = (await res.json()) as PaginatedResponse<Lead>;
    if (!res.ok || !body.success) {
      throw new Error(body.errors?.join(', ') || body.message);
    }
    return body;
  },

  createLead: async (data: LeadFormData) => {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return parseResponse<Lead>(res);
  },

  updateLead: async (id: number, data: Partial<LeadFormData>) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return parseResponse<Lead>(res);
  },

  deleteLead: async (id: number) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    await parseResponse<null>(res);
  },
};
