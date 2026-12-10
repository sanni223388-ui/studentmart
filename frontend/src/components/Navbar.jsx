import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, User, Package, ShieldCheck, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand"><div className="brand-icon"><ShoppingBag size={20} /></div><div><span className="brand-title">Student<span>Mart</span></span><span className="brand-sub">CAMPUS STORE</span></div></Link>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Store</NavLink>
          {user && <><NavLink to="/orders" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><Package size={16} /><span>My Orders</span></NavLink><NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}><User size={16} /><span>Profile</span></NavLink></>}
          {user?.role === 'admin' && <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link admin-pill active' : 'nav-link admin-pill'}><ShieldCheck size={16} /><span>Admin Panel</span></NavLink>}
        </nav>
        <div className="nav-actions">
          <Link to="/cart" className="cart-btn"><ShoppingCart size={18} /><span>Cart</span><span className="cart-badge">{cart?.totalItems || 0}</span></Link>
          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="avatar-chip">{user.profilePicture ? <img src={resolveImageUrl(user.profilePicture)} alt="" /> : <span>{user.name?.[0]}</span>}<span>{user.name.split(' ')[0]}</span></Link>
              <button onClick={async () => { await logout(); navigate('/login'); }} className="btn btn-outline btn-sm"><LogOut size={15} /><span>Logout</span></button>
            </div>
          ) : (
            <div className="auth-btns"><Link to="/login" className="btn btn-outline btn-sm"><LogIn size={15} /><span>Login</span></Link><Link to="/register" className="btn btn-primary btn-sm">Register</Link></div>
          )}
        </div>
      </div>
    </header>
  );
}
