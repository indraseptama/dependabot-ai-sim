import { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { fetchUpgradeHistory } from '../services/api';
import { formatRelativeDate } from '../utils/dates';

/**
 * Dashboard page using react-router-dom v5 hooks.
 * 
 * Breaking in v6:
 * - useHistory() → useNavigate()
 * - history.goBack() → navigate(-1)
 */
export default function Dashboard() {
  const history = useHistory();
  const location = useLocation();
  const [upgrades, setUpgrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpgradeHistory()
      .then((data) => {
        setUpgrades(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={() => history.goBack()}>
          ← Back
        </button>
        <h2>📊 Upgrade Dashboard</h2>
        <span className="route-info">Current: {location.pathname}</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{upgrades.length}</span>
          <span className="stat-label">Total Upgrades</span>
        </div>
        <div className="stat-card success">
          <span className="stat-number">
            {upgrades.filter((u) => u.status === 'merged').length}
          </span>
          <span className="stat-label">Auto-Merged</span>
        </div>
        <div className="stat-card warning">
          <span className="stat-number">
            {upgrades.filter((u) => u.status === 'pending').length}
          </span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card danger">
          <span className="stat-number">
            {upgrades.filter((u) => u.status === 'failed').length}
          </span>
          <span className="stat-label">Failed</span>
        </div>
      </div>

      <div className="card">
        <h3>📋 Recent Upgrade Activity</h3>
        {loading ? (
          <p className="loading">Loading upgrade history...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {upgrades.map((upgrade, i) => (
                <tr key={i}>
                  <td className="mono">{upgrade.package}</td>
                  <td className="mono version-old">{upgrade.from}</td>
                  <td className="mono version-new">{upgrade.to}</td>
                  <td>
                    <span className={`status-badge ${upgrade.status}`}>
                      {upgrade.status}
                    </span>
                  </td>
                  <td>{formatRelativeDate(upgrade.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <button
        className="btn btn-primary"
        onClick={() => history.push('/settings')}
      >
        ⚙️ Configure AI Agent
      </button>
    </div>
  );
}
