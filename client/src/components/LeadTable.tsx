import type { Lead, LeadStatus } from '../types';

const statusClass: Record<LeadStatus, string> = {
  New: 'badge-new',
  Contacted: 'badge-contacted',
  Qualified: 'badge-qualified',
  Lost: 'badge-lost',
};

interface Props {
  leads: Lead[];
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadTable({ leads, onEdit, onDelete }: Props) {
  if (leads.length === 0) {
    return (
      <div className="empty-state">
        <p>No leads found. Try adjusting filters or add a new lead.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Company</th>
            <th>Source</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td>
                <strong>{lead.name}</strong>
                {lead.phone && <small>{lead.phone}</small>}
              </td>
              <td>{lead.email}</td>
              <td>{lead.company ?? '—'}</td>
              <td>{lead.source ?? '—'}</td>
              <td>
                <span className={`badge ${statusClass[lead.status]}`}>{lead.status}</span>
              </td>
              <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
              <td className="actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(lead)}>
                  Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(lead)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
