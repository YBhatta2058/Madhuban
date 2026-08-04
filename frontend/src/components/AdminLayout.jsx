import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, ArrowLeft, Tag } from 'lucide-react';
import './AdminLayout.css';

function AdminLayout() {
  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <div className="admin__brand">
          <img src="/logo.jpg" alt="Madhuban" className="admin__logo" />
          <div>
            <span className="admin__name">Madhuban</span>
            <span className="admin__label">Admin Panel</span>
          </div>
        </div>

        <nav className="admin__nav">
          <NavLink to="/admin" end className={({ isActive }) => `admin__nav-link ${isActive ? 'admin__nav-link--active' : ''}`}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => `admin__nav-link ${isActive ? 'admin__nav-link--active' : ''}`}>
            <Package size={18} />
            Products
          </NavLink>
          <NavLink to="/admin/brands" className={({ isActive }) => `admin__nav-link ${isActive ? 'admin__nav-link--active' : ''}`}>
            <Tag size={18} />
            Brands
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `admin__nav-link ${isActive ? 'admin__nav-link--active' : ''}`}>
            <ShoppingCart size={18} />
            Orders
          </NavLink>
        </nav>

        <div className="admin__sidebar-footer">
          <NavLink to="/" className="admin__nav-link">
            <ArrowLeft size={18} />
            Back to Store
          </NavLink>
        </div>
      </aside>

      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
