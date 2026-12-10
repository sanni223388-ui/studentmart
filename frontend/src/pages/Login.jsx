import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, GraduationCap, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const res = await api.post('/auth/login', {
        email,
        password,
        adminOnlyLogin: adminMode
      });
      loginSuccess(res.data.token, res.data.user);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to server or invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setAdminMode(true);
      setEmail('admin@studentmart.in');
      setPassword('Admin@123');
    } else {
      setAdminMode(false);
      setEmail('student@studentmart.in');
      setPassword('Student@123');
    }
  };

  return (
    <div className="auth-fullscreen">
      {/* Left Brand Showcase Panel */}
      <div className="auth-hero-panel">
        <div className="auth-brand-top">
          <div className="brand-logo white">
            <ShoppingBag size={22} />
          </div>
          <span>StudentMart</span>
        </div>

        <div className="auth-hero-copy">
          <span className="auth-pill">OFFICIAL CAMPUS E-COMMERCE PORTAL</span>
          <h1>Your Campus Store for Books, Lab Kits & Tech Gear.</h1>
          <p>
            Sign in with your verified student or administrator account to browse campus deals,
            manage your cart, and track doorstep hostel deliveries.
          </p>

          <ul className="auth-perks">
            <li><CheckCircle2 size={18} /> Verified Student Discounts up to 40%</li>
            <li><CheckCircle2 size={18} /> Real-Time 5-Stage Order Tracking</li>
            <li><CheckCircle2 size={18} /> Free Campus Delivery on orders above ₹499</li>
          </ul>
        </div>

        <div className="auth-hero-footer">
          Atria Institute of Technology • BRJSB507 Full-Stack Capstone
        </div>
      </div>

      {/* Right Standalone Login Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-box">
          <h2>{adminMode ? 'Admin Portal Sign In' : 'Sign In to StudentMart'}</h2>
          <p className="muted">Enter your credentials to access your dashboard</p>

          <div className="role-switcher">
            <button
              type="button"
              className={!adminMode ? 'active' : ''}
              onClick={() => setAdminMode(false)}
            >
              <GraduationCap size={16} />
              <span>Student Portal</span>
            </button>
            <button
              type="button"
              className={adminMode ? 'active' : ''}
              onClick={() => setAdminMode(true)}
            >
              <ShieldCheck size={16} />
              <span>Admin Portal</span>
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  type="email"
                  placeholder="student@studentmart.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              <span>{loading ? 'Signing In...' : adminMode ? 'Sign In as Admin' : 'Sign In to Store'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="quick-demo-bar">
            <span>One-Click Demo Fill:</span>
            <div className="demo-btns">
              <button type="button" onClick={() => fillDemo('student')} className="btn btn-outline btn-sm">
                Student Demo
              </button>
              <button type="button" onClick={() => fillDemo('admin')} className="btn btn-outline btn-sm">
                Admin Demo
              </button>
            </div>
          </div>

          <p className="auth-bottom-link">
            Don’t have a student account? <Link to="/register">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
