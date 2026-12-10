import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  ArrowLeft,
  ShieldCheck,
  XCircle,
  Sparkles
} from 'lucide-react';
import api, { resolveImageUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const TRACK_STEPS = [
  { key: 'Placed', title: 'Order Placed', desc: 'Your order has been received by StudentMart Campus Desk.' },
  { key: 'Confirmed', title: 'Packed & Confirmed', desc: 'Items verified, quality-checked & packed for dispatch.' },
  { key: 'Shipped', title: 'Dispatched to Campus Hub', desc: 'Package handed over to Atria Campus Delivery Partner.' },
  { key: 'Out for Delivery', title: 'Out for Hostel Delivery', desc: 'Delivery executive is on the way to your address.' },
  { key: 'Delivered', title: 'Delivered', desc: 'Package handed over successfully.' }
];

export default function TrackOrder() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderInput, setOrderInput] = useState(searchParams.get('id') || '');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupOrder = async (idToSearch) => {
    const cleanId = (idToSearch || orderInput).trim();
    if (!cleanId) {
      setError('Please enter your Order ID (e.g., SM-173316...)');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/orders/track/${encodeURIComponent(cleanId)}`);
      setTrackedOrder(res.data);
      setSearchParams({ id: cleanId });
    } catch (err) {
      setTrackedOrder(null);
      setError(err.response?.data?.message || 'Unable to find that Order ID.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialId = searchParams.get('id');
    if (initialId) {
      lookupOrder(initialId);
    }
    if (user) {
      api.get('/orders/my-orders')
        .then((res) => {
          const list = Array.isArray(res.data) ? res.data : [];
          setMyOrders(list);
          if (!initialId && list.length > 0) {
            setOrderInput(list[0].orderNumber);
            lookupOrder(list[0].orderNumber);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const activeStepIndex = trackedOrder ? TRACK_STEPS.findIndex((s) => s.key === trackedOrder.status) : -1;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {!user && (
        <header
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            padding: '14px 36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 40
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-logo"><ShoppingBag size={20} /></div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>StudentMart</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2563eb' }}>LIVE ORDER TRACKER</div>
            </div>
          </Link>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/" className="btn btn-outline btn-sm"><ArrowLeft size={15} /> Back to Home</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          </div>
        </header>
      )}

      <div className="workspace-page" style={{ maxWidth: 960, margin: '0 auto', padding: user ? '0' : '32px 24px' }}>
        {/* Hero Search Card */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
            color: '#ffffff',
            borderRadius: 20,
            padding: '32px 28px',
            marginBottom: 24,
            boxShadow: '0 14px 30px rgba(37, 99, 235, 0.2)'
          }}
        >
          <span className="banner-chip"><Truck size={14} /> REAL-TIME SHIPMENT TRACKING</span>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: 8 }}>Track Your StudentMart Order</h1>
          <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.94rem', marginBottom: 20 }}>
            Enter your Order ID to view live 5-stage campus delivery status, estimated timeline, and package contents.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupOrder(orderInput);
            }}
            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          >
            <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                placeholder="Enter Order ID (e.g., SM-1733165421)"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '13px 16px 13px 42px',
                  borderRadius: 12,
                  border: 'none',
                  fontSize: '0.96rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-lg"
              style={{ background: '#facc15', color: '#0f172a', fontWeight: 800 }}
            >
              {loading ? 'Tracking...' : 'Track Package'}
            </button>
          </form>

          {myOrders.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.82rem' }}>
              <span style={{ color: 'rgba(255,255,255,0.85)' }}>Your Recent Orders:</span>
              {myOrders.slice(0, 4).map((o) => (
                <button
                  key={o._id}
                  type="button"
                  onClick={() => {
                    setOrderInput(o.orderNumber);
                    lookupOrder(o.orderNumber);
                  }}
                  style={{
                    background: trackedOrder?.orderNumber === o.orderNumber ? '#ffffff' : 'rgba(255,255,255,0.16)',
                    color: trackedOrder?.orderNumber === o.orderNumber ? '#1d4ed8' : '#ffffff',
                    border: '1px solid rgba(255,255,255,0.3)',
                    padding: '4px 10px',
                    borderRadius: 99,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  #{o.orderNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Live Tracking Timeline Result */}
        {trackedOrder && (
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 18, borderBottom: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ margin: 0 }}>Order #{trackedOrder.orderNumber}</h2>
                  <span
                    className="status-pill"
                    style={{
                      background: trackedOrder.status === 'Cancelled' ? '#fee2e2' : '#dbeafe',
                      color: trackedOrder.status === 'Cancelled' ? '#dc2626' : '#1d4ed8'
                    }}
                  >
                    {trackedOrder.status}
                  </span>
                </div>
                <p className="muted" style={{ fontSize: '0.85rem', marginTop: 4 }}>
                  <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Placed on {new Date(trackedOrder.createdAt).toLocaleString('en-IN')} • Destination: {trackedOrder.city || 'Bengaluru'} ({trackedOrder.pincode})
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="muted" style={{ fontSize: '0.8rem' }}>Total Paid ({trackedOrder.paymentMethod})</div>
                <strong style={{ fontSize: '1.3rem', color: '#2563eb' }}>₹{(trackedOrder.totalAmount || 0).toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {trackedOrder.status === 'Cancelled' ? (
              <div style={{ padding: 24, marginTop: 18, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 12, color: '#b91c1c' }}>
                <XCircle size={28} />
                <div>
                  <h4 style={{ margin: 0 }}>This order was cancelled</h4>
                  <p style={{ fontSize: '0.86rem', margin: 0 }}>All items from this order were returned to campus inventory.</p>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {TRACK_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIndex;
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <div
                      key={step.key}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 16,
                        padding: '14px 18px',
                        borderRadius: 14,
                        background: isCurrent ? '#eff6ff' : completed ? '#f8fafc' : '#ffffff',
                        border: isCurrent ? '1.5px solid #2563eb' : '1px solid #e2e8f0'
                      }}
                    >
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: completed ? '#2563eb' : '#e2e8f0',
                          color: completed ? '#ffffff' : '#64748b',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 800,
                          flexShrink: 0
                        }}
                      >
                        {completed ? <CheckCircle2 size={18} /> : idx + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ color: completed ? '#0f172a' : '#64748b', fontSize: '0.98rem' }}>{step.title}</strong>
                          {isCurrent && (
                            <span style={{ fontSize: '0.72rem', fontWeight: 800, background: '#2563eb', color: '#ffffff', padding: '2px 9px', borderRadius: 99 }}>
                              CURRENT STAGE
                            </span>
                          )}
                        </div>
                        <p className="muted" style={{ fontSize: '0.84rem', marginTop: 3 }}>{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Shipment Items */}
            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #e2e8f0' }}>
              <h4 style={{ marginBottom: 12 }}>Items in This Shipment ({trackedOrder.items?.length || 0})</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {(trackedOrder.items || []).map((it, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                    {it.image && <img src={resolveImageUrl(it.image)} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />}
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{it.name}</div>
                      <div className="muted" style={{ fontSize: '0.8rem' }}>Qty: {it.quantity} × ₹{it.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
