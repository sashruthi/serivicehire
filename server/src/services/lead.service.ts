import { and, asc, count, desc, eq, like, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { leadStatuses, leadsTable, type LeadStatus } from '../db/schema.js';
import type { Lead, LeadFilters, LeadStats } from '../types/index.js';
import type { CreateLeadInput, UpdateLeadInput } from '../validators/lead.validator.js';

export class LeadError extends Error {
  constructor(
    message: string,
    public statusCode = 400,
    public errors: string[] = [message],
  ) {
    super(message);
  }
}

const DEFAULT_LIMIT = 10;

function buildWhere(filters: LeadFilters) {
  const conditions = [];

  if (filters.status) {
    conditions.push(eq(leadsTable.status, filters.status as LeadStatus));
  }
  if (filters.source) {
    conditions.push(eq(leadsTable.source, filters.source));
  }
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(
      or(
        like(leadsTable.name, term),
        like(leadsTable.email, term),
        like(leadsTable.company, term),
      )!,
    );
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export async function listLeads(filters: LeadFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? DEFAULT_LIMIT));
  const offset = (page - 1) * limit;
  const where = buildWhere(filters);
  const orderBy = filters.sort === 'oldest' ? asc(leadsTable.createdAt) : desc(leadsTable.createdAt);

  const [rows, [{ total }]] = await Promise.all([
    db.select().from(leadsTable).where(where).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ total: count() }).from(leadsTable).where(where),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return { leads: rows, total, page, totalPages, limit };
}

export async function getLeadStats(): Promise<LeadStats> {
  const rows = await db
    .select({ status: leadsTable.status, count: count() })
    .from(leadsTable)
    .groupBy(leadsTable.status);

  const stats: LeadStats = {
    New: 0,
    Contacted: 0,
    Qualified: 0,
    Lost: 0,
    total: 0,
  };

  for (const row of rows) {
    const key = row.status as LeadStatus;
    if (leadStatuses.includes(key)) {
      stats[key] = row.count;
      stats.total += row.count;
    }
  }

  return stats;
}

export async function getLeadById(id: number): Promise<Lead | null> {
  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
  return lead ?? null;
}

export async function createLead(input: CreateLeadInput, createdBy: number): Promise<Lead> {
  const [lead] = await db
    .insert(leadsTable)
    .values({
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      source: input.source,
      status: input.status ?? 'New',
      notes: input.notes,
      assignedTo: input.assignedTo,
      createdBy,
      updatedAt: sql`(datetime('now'))`,
    })
    .returning();

  return lead;
}

export async function updateLead(id: number, input: UpdateLeadInput): Promise<Lead> {
  const existing = await getLeadById(id);
  if (!existing) {
    throw new LeadError('Lead not found', 404, ['No lead with that ID']);
  }

  const [lead] = await db
    .update(leadsTable)
    .set({
      ...input,
      updatedAt: sql`(datetime('now'))`,
    })
    .where(eq(leadsTable.id, id))
    .returning();

  return lead;
}

export async function deleteLead(id: number): Promise<void> {
  const existing = await getLeadById(id);
  if (!existing) {
    throw new LeadError('Lead not found', 404, ['No lead with that ID']);
  }
  await db.delete(leadsTable).where(eq(leadsTable.id, id));
}
