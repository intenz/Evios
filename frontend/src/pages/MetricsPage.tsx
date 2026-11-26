import { useEffect, useState } from "react";
import { api, ApiError } from "../api/client";
import { MetricsPublic } from "../types";

export default function MetricsPage() {
  const [metrics, setMetrics] = useState<MetricsPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await api.getMetrics();
        if (active) setMetrics(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiError ? err.message : "Failed to load metrics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Metrics</h1>
          <p className="page-subtitle">
            System overview available to Admins and Managers.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <p>Loading metrics...</p>
        </div>
      ) : metrics ? (
        <>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-label">Total Users</div>
              <div className="metric-value">{metrics.total_users}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Active Users</div>
              <div className="metric-value">{metrics.active_users}</div>
            </div>
            <div className="metric-card">
              <div className="metric-label">Total Items</div>
              <div className="metric-value">{metrics.total_items}</div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Users by Role</h2>
            <div className="metrics-grid" style={{ marginBottom: 0 }}>
              {Object.entries(metrics.users_by_role).map(([role, count]) => (
                <div key={role} className="metric-card">
                  <div className="metric-label">{role}</div>
                  <div className="metric-value">{count}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
