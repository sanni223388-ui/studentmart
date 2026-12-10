import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Loader2, CheckCircle2, CreditCard, User, TicketPercent } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { detectCurrentAddress } from '../utils/location';
import api from '../api';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({ fullName: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [address, setAddress] = useState({ street: user?.address?.street || '', city: user?.address?.city || 'Bengaluru', state: user?.address?.state || 'Karnataka', pincode: user?.address?.pincode || '' });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [locating, setLocating] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [placing, setPlacing] = useState(false);

  const subtotal = cart?.subtotal || 0;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee = discountedSubtotal === 0 || discountedSubtotal >= 499 ? 0 : 40;
  const finalTotal = discountedSubtotal + deliveryFee;

  const handleApplyCoupon = async () => {
    setStatusMsg({ type: '', text: '' });
    if (!couponInput.trim()) return;
    try {
      const res = await api.post('/orders/validate-coupon', { code: couponInput, subtotal });
      setAppliedCoupon(res.data);
      setStatusMsg({ type: 'success', text: `Promo "${res.data.code}" applied! You saved ₹${res.data.discountAmount}.` });
    } catch (err) {
      setAppliedCoupon(null);
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Invalid coupon code' });
    }
  };

  const handleAutoDetectLocation = async () => {
    setStatusMsg({ type: '', text: '' });
    try {
      setLocating(true);
      const detected = await detectCurrentAddress();
      setAddress((prev) => ({
        street: detected.street || prev.street,
        city: detected.city || prev.city,
        state: detected.state || prev.state,
        pincode: detected.pincode || prev.pincode
      }));
      setStatusMsg({ type: 'success', text: 'Address auto-filled from your current GPS location!' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLocating(false);
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    try {
      setPlacing(true);
      const res = await api.post('/orders', {
        customerDetails: customer,
        deliveryAddress: address,
        paymentMethod,
        couponCode: appliedCoupon?.code || ''
      });
      await fetchCart();
      navigate('/orders', { state: { newOrder: res.data.order } });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Failed to place order' });
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="workspace-page">
      <div className="section-title-row"><h1>Checkout & Promo Savings</h1></div>

      {statusMsg.text && (
        <div className={`alert ${statusMsg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {statusMsg.text}
        </div>
      )}

      <form onSubmit={placeOrder} className="cart-layout">
        <div>
          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <User size={18} color="#2563eb" /> 1. Customer Details
            </h3>
            <div className="form-grid">
              <div className="form-group"><label>Full Name *</label><input value={customer.fullName} onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Email *</label><input type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} required /></div>
                <div className="form-group"><label>Phone *</label><input value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} required /></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={18} color="#2563eb" /> 2. Delivery Address</h3>
              <button type="button" onClick={handleAutoDetectLocation} disabled={locating} className="btn btn-outline btn-sm" style={{ borderColor: '#2563eb', color: '#2563eb' }}>
                {locating ? <><Loader2 size={15} /><span>Detecting GPS...</span></> : <><Navigation size={15} /><span>Use Current Location</span></>}
              </button>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Street / Hostel Address *</label><input value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required /></div>
              <div className="form-row-3">
                <div className="form-group"><label>City *</label><input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required /></div>
                <div className="form-group"><label>State *</label><input value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} required /></div>
                <div className="form-group"><label>Pincode *</label><input value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} required /></div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}><CreditCard size={18} color="#2563eb" /> 3. Payment Method</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['Cash on Delivery', 'UPI / QR', 'Student Card'].map((m) => (
                <button key={m} type="button" onClick={() => setPaymentMethod(m)} className={`btn btn-sm ${paymentMethod === m ? 'btn-primary' : 'btn-outline'}`}>{m}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="card summary-card">
          <h3 style={{ marginBottom: 14 }}>Order Summary</h3>

          {/* Student Promo Coupon Box */}
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 16 }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <TicketPercent size={15} color="#2563eb" /> Apply Student Promo Code
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                placeholder="STUDENT10 / ATRIA50 / LAB20"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
              />
              <button type="button" onClick={handleApplyCoupon} className="btn btn-outline btn-sm">Apply</button>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {['STUDENT10', 'ATRIA50', 'LAB20'].map((c) => (
                <button key={c} type="button" onClick={() => setCouponInput(c)} className="count-pill" style={{ border: 'none', cursor: 'pointer' }}>{c}</button>
              ))}
            </div>
          </div>

          <div className="summary-row"><span>Items Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
          {discountAmount > 0 && (
            <div className="summary-row" style={{ color: '#16a34a', fontWeight: 600 }}>
              <span>Promo Discount ({appliedCoupon.code})</span>
              <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="summary-row"><span>Campus Delivery</span><span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span></div>
          <div className="summary-total"><span>Total Payable</span><span>₹{finalTotal.toLocaleString('en-IN')}</span></div>

          <button type="submit" disabled={placing || !cart?.items?.length} className="btn btn-primary btn-block btn-lg">
            <CheckCircle2 size={18} />
            <span>{placing ? 'Placing Order...' : 'Place Order'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
