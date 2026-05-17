import type { LeadStats } from '../types';

const cards: { key: keyof Omit<LeadStats, 'total'>; label: string; className: string }[] = [
  { key: 'New', label: 'New', className: 'stat-new' },
  { key: 'Contacted', label: 'Contacted', className: 'stat-contacted' },
  { key: 'Qualified', label: 'Qualified', className: 'stat-qualified' },
  { key: 'Lost', label: 'Lost', className: 'stat-lost' },
];

interface Props {
  stats: LeadStats | null;
  loading?: boolean;
}

export function StatsCards({ stats, loading }: Props) {
  if (loading) {
    return (
      <div className="stats-grid">
        {cards.map((c) => (
          <div key={c.key} className={`stat-card ${c.className} skeleton`} />
        ))}
      </div>
    );
  }

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div key={c.key} className={`stat-card ${c.className}`}>
          <span className="stat-label">{c.label}</span>
          <span className="stat-value">{stats?.[c.key] ?? 0}</span>
        </div>
      ))}
      <div className="stat-card stat-total">
        <span className="stat-label">Total Leads</span>
        <span className="stat-value">{stats?.total ?? 0}</span>
      </div>
    </div>
  );
}
