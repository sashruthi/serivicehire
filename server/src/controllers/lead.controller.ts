import { Response } from 'express';
import {
  createLead,
  deleteLead,
  getLeadById,
  getLeadStats,
  LeadError,
  listLeads,
  updateLead,
} from '../services/lead.service.js';
import type { ApiResponse, AuthRequest, Lead, LeadStats, PaginatedResponse } from '../types/index.js';
import { createLeadSchema, updateLeadSchema } from '../validators/lead.validator.js';

export async function listLeadsHandler(req: AuthRequest, res: Response<PaginatedResponse<Lead>>) {
  const { status, source, search, sort, page, limit } = req.query;

  const result = await listLeads({
    status: status as string | undefined,
    source: source as string | undefined,
    search: search as string | undefined,
    sort: sort === 'oldest' ? 'oldest' : 'latest',
    page: page ? parseInt(page as string, 10) : 1,
    limit: limit ? parseInt(limit as string, 10) : undefined,
  });

  return res.json({
    success: true,
    message: 'Leads retrieved',
    data: result.leads,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
    limit: result.limit,
  });
}

export async function statsHandler(req: AuthRequest, res: Response<ApiResponse<LeadStats>>) {
  const stats = await getLeadStats();
  return res.json({ success: true, message: 'Lead statistics retrieved', data: stats });
}

export async function getLeadHandler(req: AuthRequest, res: Response<ApiResponse<Lead>>) {
  const id = parseInt(String(req.params.id), 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ success: false, message: 'Invalid lead ID' });
  }

  const lead = await getLeadById(id);
  if (!lead) {
    return res.status(404).json({ success: false, message: 'Lead not found' });
  }

  return res.json({ success: true, message: 'Lead retrieved', data: lead });
}

export async function createLeadHandler(req: AuthRequest, res: Response<ApiResponse<Lead>>) {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => e.message),
    });
  }

  const lead = await createLead(parsed.data, req.user!.id);
  return res.status(201).json({ success: true, message: 'Lead created', data: lead });
}

export async function updateLeadHandler(req: AuthRequest, res: Response<ApiResponse<Lead>>) {
  const id = parseInt(String(req.params.id), 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ success: false, message: 'Invalid lead ID' });
  }

  const parsed = updateLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: parsed.error.errors.map((e) => e.message),
    });
  }

  try {
    const lead = await updateLead(id, parsed.data);
    return res.json({ success: true, message: 'Lead updated', data: lead });
  } catch (err) {
    if (err instanceof LeadError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors,
      });
    }
    throw err;
  }
}

export async function deleteLeadHandler(req: AuthRequest, res: Response<ApiResponse<null>>) {
  const id = parseInt(String(req.params.id), 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ success: false, message: 'Invalid lead ID' });
  }

  try {
    await deleteLead(id);
    return res.json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    if (err instanceof LeadError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors,
      });
    }
    throw err;
  }
}
