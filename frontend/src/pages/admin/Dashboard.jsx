import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShoppingCart, DollarSign, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { getStats } from '../../api';
import './Admin.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="admin-page"><div className="admin-loading">Loading dashboard...</div></div>;
  if (error) return <div className="admin-page"><div className="admin-error">Error: {error}</div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1>Dashboard</h1>
        <p>Overview of your store</p>
      </div>

      <div className="dashboard__stats">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--green">
            <Package size={22} />
          </div>
          <div className="stat-card__info">
            <span className="stat-card__value">{stats.products.active}</span>
            <span className="stat-card__label">Active Products</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--orange">
            <ShoppingCart size={22} />
          </div>
          <div className="stat-card__info">
            <span className="stat-card__value">{stats.orders.total}</span>
            <span className="stat-card__label">Total Orders</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--blue">
            <TrendingUp size={22} />
          </div>
          <div className="stat-card__info">
            <span className="stat-card__value">&#8377;{stats.revenue.toLocaleString()}</span>
            <span className="stat-card__label">Total Revenue</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--red">
            <AlertTriangle size={22} />
          </div>
          <div className="stat-card__info">
            <span className="stat-card__value">{stats.products.lowStock + stats.products.outOfStock}</span>
            <span className="stat-card__label">Low / Out of Stock</span>
          </div>
        </div>
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__card">
          <div className="dashboard__card-header">
            <h2>
              <Clock size={18} />
              Recent Orders
            </h2>
            <Link to="/admin/orders" className="dashboard__card-link">View all</Link>
          </div>
          {stats.recentOrders.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="admin-table__mono">{order.orderNumber}</td>
                    <td>{order.customer.firstName} {order.customer.lastName}</td>
                    <td>&#8377;{order.total}</td>
                    <td>
                      <span className={`status-badge status-badge--${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="admin-empty-text">No orders yet</p>
          )}
        </div>

        <div className="dashboard__card">
          <div className="dashboard__card-header">
            <h2>
              <Package size={18} />
              Quick Stats
            </h2>
          </div>
          <div className="dashboard__quick-stats">
            <div className="dashboard__quick-stat">
              <span>Total Products</span>
              <strong>{stats.products.total}</strong>
            </div>
            <div className="dashboard__quick-stat">
              <span>Active</span>
              <strong className="text-green">{stats.products.active}</strong>
            </div>
            <div className="dashboard__quick-stat">
              <span>Low Stock (&#8804; 10)</span>
              <strong className="text-orange">{stats.products.lowStock}</strong>
            </div>
            <div className="dashboard__quick-stat">
              <span>Out of Stock</span>
              <strong className="text-red">{stats.products.outOfStock}</strong>
            </div>
            <div className="dashboard__quick-stat">
              <span>Pending Orders</span>
              <strong className="text-orange">{stats.orders.pending}</strong>
            </div>
          </div>
          <div className="dashboard__card-actions">
            <Link to="/admin/products/new" className="btn btn--primary">Add Product</Link>
            <Link to="/admin/orders" className="btn btn--outline">View Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
