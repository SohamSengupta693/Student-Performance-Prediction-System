import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const checkStatus = () => {
    setLoading(true);
    setError('');
    Promise.all([api.getHealth(), api.getMlMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; System Status</h1>
          <p className="page-subtitle">
            Live backend connectivity, ML model metadata, and environment configuration.
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={checkStatus} disabled={loading}>
          <RefreshCw size={15} /> {loading ? 'Checking...' : 'Refresh Status'}
        </button>
      </div>

      {error && <div className="alert alert-error">Backend connection error: {error}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">API &amp; Database Connection</h2>
          </div>
          <div className="detail-row">
            <span className="detail-label">API Base URL</span>
            <span className="detail-value">{import.meta.env.VITE_API_BASE_URL || '/api'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Backend Status</span>
            <span className="detail-value">
              {loading ? 'Checking...' : health?.status === 'ok' ? 'Connected' : 'Unavailable'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Database</span>
            <span className="detail-value">SQLite + SQLAlchemy ORM</span>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Active ML Model</h2>
          </div>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading model metadata...</p>
          ) : !metrics ? (
            <p style={{ color: 'var(--text-muted)' }}>Model metadata unavailable.</p>
          ) : (
            <>
              <div className="detail-row">
                <span className="detail-label">Selected Model</span>
                <span className="detail-value">{metrics.selected_model}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model Version</span>
                <span className="detail-value">{metrics.model_version}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Dataset</span>
                <span className="detail-value">{metrics.dataset_type}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Test Accuracy</span>
                <span className="detail-value">{(metrics.accuracy * 100).toFixed(1)}%</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
