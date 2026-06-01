import { useState, useEffect } from 'react';
import { getDashboardSummary } from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { showToast } from '../components/Toast.jsx';
import './Dashboard.css';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const res = await getDashboardSummary();
      setSummary(res.data);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (!summary) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="empty-state-icon">📊</span>
          <h3 className="empty-state-title">Unable to load dashboard</h3>
          <p className="empty-state-text">Please check your connection and try again.</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={fetchSummary}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const cards = [
    {
      icon: '📦',
      label: 'Total Products',
      value: summary.total_products ?? 0,
      accent: 'indigo',
    },
    {
      icon: '👥',
      label: 'Total Customers',
      value: summary.total_customers ?? 0,
      accent: 'emerald',
    },
    {
      icon: '📋',
      label: 'Total Orders',
      value: summary.total_orders ?? 0,
      accent: 'amber',
    },
    {
      icon: '💰',
      label: 'Total Revenue',
      value: `$${(summary.total_revenue ?? 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      accent: 'rose',
    },
  ];

  const lowStockProducts = summary.low_stock_products || [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory and orders</p>
        </div>
      </div>

      <div className="dashboard-cards">
        {cards.map((card) => (
          <div key={card.label} className={`dashboard-card dashboard-card-${card.accent}`}>
            <div className="dashboard-card-header">
              <span className="dashboard-card-icon">{card.icon}</span>
              <span className="dashboard-card-label">{card.label}</span>
            </div>
            <div className="dashboard-card-value">{card.value}</div>
            <div className={`dashboard-card-glow dashboard-card-glow-${card.accent}`} />
          </div>
        ))}
      </div>

      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h2 className="dashboard-section-title">
            <span>⚠️</span> Low Stock Alerts
          </h2>
          <span className="badge badge-warning">{lowStockProducts.length} items</span>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="card">
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <span className="empty-state-icon">✅</span>
              <h3 className="empty-state-title">All stock levels are healthy</h3>
              <p className="empty-state-text">No products with quantity ≤ 10</p>
            </div>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((product) => (
                  <tr key={product.id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {product.name}
                    </td>
                    <td>
                      <code className="sku-code">{product.sku}</code>
                    </td>
                    <td>
                      <span
                        className={`stock-qty ${
                          product.quantity <= 5 ? 'stock-critical' : 'stock-low'
                        }`}
                      >
                        {product.quantity}
                      </span>
                    </td>
                    <td>
                      {product.quantity <= 5 ? (
                        <span className="badge badge-danger">Critical</span>
                      ) : (
                        <span className="badge badge-warning">Low</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
