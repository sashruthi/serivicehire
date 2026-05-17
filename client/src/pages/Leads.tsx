import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { LeadForm } from '../components/LeadForm';
import { LeadTable } from '../components/LeadTable';
import type { Lead, LeadFilters, LeadFormData, LeadStatus } from '../types';

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Lost'];

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'latest' | 'oldest'>('latest');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters: LeadFilters = { page, sort };
      if (status) filters.status = status;
      if (source) filters.source = source;
      if (search) filters.search = search;

      const res = await api.getLeads(filters);
      setLeads(res.data ?? []);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [page, status, source, search, sort]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setModalOpen(true);
  };

  const handleSubmit = async (data: LeadFormData) => {
    if (editing) {
      await api.updateLead(editing.id, data);
    } else {
      await api.createLead(data);
    }
    setModalOpen(false);
    setEditing(null);
    fetchLeads();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await api.deleteLead(deleteTarget.id);
    setDeleteTarget(null);
    fetchLeads();
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Leads</h2>
          <p>{total} lead{total !== 1 ? 's' : ''} in pipeline</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Add Lead
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="filters-bar" onSubmit={handleSearch}>
        <input
          placeholder="Search name, email, company…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          placeholder="Source"
          value={source}
          onChange={(e) => { setSource(e.target.value); setPage(1); }}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value as 'latest' | 'oldest')}>
          <option value="latest">Latest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button type="submit" className="btn btn-secondary">Search</button>
      </form>

      {loading ? (
        <div className="loading-inline"><div className="spinner" /> Loading leads…</div>
      ) : (
        <LeadTable leads={leads} onEdit={openEdit} onDelete={setDeleteTarget} />
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Lead' : 'New Lead'}</h3>
            <LeadForm
              lead={editing}
              onSubmit={handleSubmit}
              onCancel={() => { setModalOpen(false); setEditing(null); }}
            />
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal modal-sm">
            <h3>Delete lead?</h3>
            <p>Remove <strong>{deleteTarget.name}</strong>? This cannot be undone.</p>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
