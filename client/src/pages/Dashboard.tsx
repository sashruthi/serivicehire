import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { StatsCards } from '../components/StatsCards';
import type { LeadStats } from '../types';

export function Dashboard() {
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getStats()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of your lead pipeline</p>
        </div>
        <Link to="/leads" className="btn btn-primary">
          Manage Leads
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <StatsCards stats={stats} loading={loading} />
    </div>
  );
}
