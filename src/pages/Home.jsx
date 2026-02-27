import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { fetchPackages } from '../services/api';
import { formatRelativeDate, getDaysUntil } from '../utils/dates';

/**
 * Home page using react-router-dom v5 useHistory hook.
 * 
 * Breaking in v6:
 * - useHistory() → useNavigate()
 * - history.push() → navigate()
 */
export default function Home() {
  const history = useHistory();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPackages()
      .then((data) => {
        setPackages(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleNavigate = (path) => {
    history.push(path);
  };

  return (
    <div className="page">
      <div className="hero">
        <h2>🤖 AI-Powered Dependency Upgrades</h2>
        <p>
          This project demonstrates how an AI agent can automatically create
          Pull Requests to fix breaking changes when Dependabot bumps
          dependencies.
        </p>
        <button className="btn btn-primary" onClick={() => handleNavigate('/dashboard')}>
          View Dashboard →
        </button>
      </div>

      <div className="card">
        <h3>📦 Outdated Packages</h3>
        <p className="card-subtitle">
          These packages are intentionally outdated to trigger Dependabot PRs.
        </p>

        {loading && <p className="loading">Loading packages...</p>}
        {error && <p className="error">Error: {error}</p>}

        {!loading && !error && (
          <div className="package-grid">
            {packages.map((pkg) => (
              <div key={pkg.name} className="package-card">
                <div className="package-header">
                  <span className="package-name">{pkg.name}</span>
                  <span className="package-badge">{pkg.severity}</span>
                </div>
                <div className="package-versions">
                  <span className="version-old">{pkg.currentVersion}</span>
                  <span className="arrow">→</span>
                  <span className="version-new">{pkg.latestVersion}</span>
                </div>
                <p className="package-date">
                  Updated {formatRelativeDate(pkg.lastUpdated)}
                </p>
                <p className="package-days">
                  {getDaysUntil(pkg.nextCheck)} days until next check
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
