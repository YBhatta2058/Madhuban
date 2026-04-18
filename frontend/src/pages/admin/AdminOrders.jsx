import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getOrders, updateOrderStatus } from '../../api';
import './Admin.css';

const STATUS_OPTIONS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await getOrders({ status: statusFilter });
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  if (loading && orders.length === 0) return <div className="admin-page"><div className="admin-loading">Loading orders...</div></div>;
  if (error) return <div className="admin-page"><div className="admin-error">Error: {error}</div></div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Orders</h1>
          <p>{orders.length} orders</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-toolbar__filters">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              className={`admin-filter-btn ${statusFilter === s ? 'admin-filter-btn--active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-wrapper">
        {orders.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <>
                  <tr key={order._id} className="admin-table__clickable" onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}>
                    <td className="admin-table__mono">{order.orderNumber}</td>
                    <td>
                      <strong>{order.customer.firstName} {order.customer.lastName}</strong>
                      <span className="admin-table__sub">{order.customer.email}</span>
                    </td>
                    <td>{order.items.length} items</td>
                    <td><strong>&#8377;{order.total}</strong></td>
                    <td>{order.paymentMethod.toUpperCase()}</td>
                    <td>
                      <select
                        className={`status-select status-select--${order.status}`}
                        value={order.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusChange(order._id, e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {STATUS_OPTIONS.filter((s) => s !== 'all').map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="admin-table__sub">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td>
                      {expandedOrder === order._id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </td>
                  </tr>
                  {expandedOrder === order._id && (
                    <tr key={`${order._id}-detail`} className="admin-table__expanded">
                      <td colSpan={8}>
                        <div className="order-detail">
                          <div className="order-detail__section">
                            <h4>Shipping Address</h4>
                            <p>
                              {order.customer.firstName} {order.customer.lastName}<br />
                              {order.customer.address}<br />
                              {order.customer.city}, {order.customer.state} {order.customer.pincode}<br />
                              {order.customer.phone}
                            </p>
                          </div>
                          <div className="order-detail__section">
                            <h4>Items</h4>
                            <div className="order-detail__items">
                              {order.items.map((item, i) => (
                                <div className="order-detail__item" key={i}>
                                  <span>{item.name}</span>
                                  <span>x{item.quantity}</span>
                                  <span>&#8377;{item.price * item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="order-detail__section">
                            <h4>Payment</h4>
                            <p>
                              Subtotal: &#8377;{order.subtotal}<br />
                              Shipping: {order.shipping === 0 ? 'Free' : `₹${order.shipping}`}<br />
                              <strong>Total: &#8377;{order.total}</strong>
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="admin-empty-text">No orders found</p>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
