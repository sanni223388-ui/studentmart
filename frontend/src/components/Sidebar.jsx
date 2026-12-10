import React from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Store,
  ShoppingCart,
  Package,
  Truck,
  Heart,
  User,
  Tag,
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Users,
  TicketPercent,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../api';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;
  const isAdmin = user.role === 'admin';
  const currentTab = new URLSearchParams(location.search).get('tab') || 'overview';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const adminNavItems = [
    { tab: 'overview', label: 'Dashboard & Analytics', icon: <LayoutDashboard size={18} /> },
    { tab: 'products', label: 'Manage Products & Approvals', icon: <Boxes size={18} /> },
    { tab: 'orders', label: 'All Orders & CSV Export', icon: <ClipboardList size={18} /> },
    { tab: 'coupons', label: 'Promo Coupons', icon: <TicketPercent size={18} /> },
    { tab: 'users', label: 'Manage Users', icon: <Users size={18} /> }
  ];

  const getActiveBarStyle = (active) =>
    active
      ? {
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          color: '#ffffff',
          borderLeft: '4px solid #0f172a',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)'
        }
      : {};

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo"><ShoppingBag size={20} /></div>
        <div>
          <div className="brand-name">StudentMart</div>
          <div className="brand-tag">{isAdmin ? 'ADMIN CONSOLE' : 'CAMPUS STORE'}</div>
        </div>
      </div>

      <div className="sidebar-user-card">
        {user.profilePicture ? (
          <img src={resolveImageUrl(user.profilePicture)} alt={user.name} className="sidebar-avatar" />
        ) : (
          <div className="sidebar-avatar-fallback">{user.name?.charAt(0).toUpperCase()}</div>
        )}
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user.name}</div>
          <div className="sidebar-user-role">{isAdmin ? 'Administrator' : user.usn || 'Student'}</div>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">{isAdmin ? 'ADMINISTRATION' : 'STUDENT MENU'}</div>

        {isAdmin ? (
          <>
            {adminNavItems.map((item) => {
              const isTabActive = location.pathname === '/admin' && currentTab === item.tab;
              return (
                <Link
                  key={item.tab}
                  to={`/admin?tab=${item.tab}`}
                  className={`side-link ${isTabActive ? 'active' : ''}`}
                  style={getActiveBarStyle(isTabActive)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="sidebar-label" style={{ marginTop: 14 }}>STOREFRONT</div>
            <NavLink
              to="/store"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Store size={18} /><span>Browse Live Store</span>
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <User size={18} /><span>Admin Profile</span>
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/store"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Store size={18} /><span>Browse Store</span>
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <ShoppingCart size={18} /><span>My Cart</span><span className="side-badge">{cart?.totalItems || 0}</span>
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Package size={18} /><span>My Orders & Invoices</span>
            </NavLink>
            <NavLink
              to="/track-order"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Truck size={18} /><span>Track Order Live</span>
            </NavLink>
            <NavLink
              to="/wishlist"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Heart size={18} /><span>Saved Wishlist</span>
            </NavLink>
            <NavLink
              to="/sell"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <Tag size={18} /><span>Sell Used Books / Kits</span>
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => getActiveBarStyle(isActive)}
            >
              <User size={18} /><span>My Profile & Password</span>
            </NavLink>
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn"><LogOut size={18} /><span>Sign Out</span></button>
      </div>
    </aside>
  );
}
