import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    college: 'Atria Institute of Technology, Bengaluru',
    usn: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    try {
      setLoading(true);
      const res = await api.post('/auth/register', form);
      loginSuccess(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-fullscreen">
      <div className="auth-hero-panel">
        <div className="auth-brand-top">
          <div className="brand-logo white"><ShoppingBag size={22} /></div>
          <span>StudentMart</span>
        </div>
        <div className="auth-hero-copy">
          <span className="auth-pill">JOIN CAMPUS MARKETPLACE</span>
          <h1>Create Your Student Account in Seconds.</h1>
          <p>Get instant access to lab kits, textbooks, scientific calculators, and hostel essentials.</p>
          <ul className="auth-perks">
            <li><CheckCircle2 size={18} /> Save items to your personal Wishlist & Cart</li>
            <li><CheckCircle2 size={18} /> Manage hostel & home delivery addresses</li>
            <li><CheckCircle2 size={18} /> Instant order confirmation & tracking</li>
          </ul>
        </div>
        <div className="auth-hero-footer">Atria Institute of Technology • Bengaluru</div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-box">
          <h2>Create StudentMart Account</h2>
          <p className="muted">Fill in your student details below</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input placeholder="e.g., Sanni Kumar" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input type="email" placeholder="you@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Mobile Number</label>
                <input placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label>College USN</label>
                <input placeholder="1AT24CS085" value={form.usn} onChange={e => setForm({ ...form, usn: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password * (Min 6 chars)</label>
                <input type="password" placeholder="••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Confirm Password *</label>
                <input type="password" placeholder="••••••" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              <span>{loading ? 'Creating Account...' : 'Register & Enter Store'}</span>
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="auth-bottom-link">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
