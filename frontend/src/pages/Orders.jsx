import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Package, CheckCircle2, Printer, XCircle, MapPin, X } from 'lucide-react';
import api, { resolveImageUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function Orders() {
  const { state } = useLocation();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/orders/my-orders');
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load orders. Please check backend connection.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this order and restore product stock?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`);
      setMsg('Order cancelled and product stock restored.');
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel order');
    }
  };

  return (
    <div className="workspace-page">
      {state?.newOrder && (
        <div className="confirmation-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={24} />
            <div>
              <h3>Order Confirmed! Reference #{state.newOrder.orderNumber}</h3>
              <p>Your order of ₹{(state.newOrder.totalAmount || 0).toLocaleString('en-IN')} is confirmed and ready for tracking.</p>
            </div>
          </div>
        </div>
      )}

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-title-row">
        <h1>Orders, Invoices & Live Tracking</h1>
        <span className="count-pill">{orders.length} orders</span>
      </div>

      {loading ? (
        <div className="card"><p className="muted">Loading your order history...</p></div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <Package size={40} className="muted" />
          <h3>No orders placed yet</h3>
          <p>Add items to your cart and place an order to view live tracking and printable invoices here.</p>
          <Link to="/" className="btn btn-primary">Explore Store</Link>
        </div>
      ) : (
        orders.map((o) => {
          const stepIndex = STEPS.indexOf(o.status || 'Placed');
          return (
            <div key={o._id} className="card">
              <div className="order-top" style={{ flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="order-id" style={{ marginRight: 10 }}>Order #{o.orderNumber}</span>
                  <span className="status-pill">{o.status || 'Placed'}</span>
                  {o.couponCode && (
                    <span className="count-pill" style={{ marginLeft: 8 }}>
                      Promo: {o.couponCode} (-₹{o.discountAmount || 0})
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong style={{ fontSize: '1.1rem' }}>₹{(o.totalAmount || 0).toLocaleString('en-IN')}</strong>
                  <Link to={`/track-order?id=${o.orderNumber}`} className="btn btn-primary btn-sm"><span>Track Live</span></Link>
                  <button type="button" onClick={() => setInvoiceOrder(o)} className="btn btn-outline btn-sm">
                    <Printer size={15} /> <span>View / Print Invoice</span>
                  </button>
                  {['Placed', 'Confirmed'].includes(o.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(o._id)}
                      className="btn btn-outline btn-sm"
                      style={{ color: '#dc2626', borderColor: '#fecaca' }}
                    >
                      <XCircle size={15} /> <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>

              {o.status !== 'Cancelled' && (
                <div className="tracker-bar">
                  {STEPS.map((s, i) => (
                    <div key={s} className={`tracker-step ${i <= stepIndex ? 'completed' : ''}`}>
                      <div className="tracker-dot">{i + 1}</div>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                {(o.items || []).map((it, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      background: '#f8fafc',
                      padding: '6px 12px',
                      borderRadius: 8,
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    {it.image && (
                      <img
                        src={resolveImageUrl(it.image)}
                        alt=""
                        style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover' }}
                      />
                    )}
                    <span style={{ fontSize: '0.85rem' }}>
                      <strong>{it.name}</strong> × {it.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <p className="muted" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} /> {o.customerDetails?.fullName} ({o.customerDetails?.phone}) —{' '}
                {o.deliveryAddress?.street}, {o.deliveryAddress?.city} - {o.deliveryAddress?.pincode}
              </p>
            </div>
          );
        })
      )}

      {/* In-App Printable Tax / Order Invoice Modal */}
      {invoiceOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 100,
            padding: 20
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              maxWidth: 680,
              width: '100%',
              padding: 32,
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #2563eb', paddingBottom: 16 }}>
              <div>
                <h2 style={{ color: '#2563eb', margin: 0 }}>StudentMart Invoice</h2>
                <p className="muted" style={{ fontSize: '0.85rem' }}>Atria Institute of Technology Campus Store, Bengaluru</p>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.88rem' }}>
                <strong>Order #{invoiceOrder.orderNumber}</strong><br />
                <span>Date: {new Date(invoiceOrder.createdAt).toLocaleDateString('en-IN')}</span><br />
                <span>Status: {invoiceOrder.status}</span>
              </div>
            </div>

            <div style={{ margin: '18px 0', fontSize: '0.9rem', lineHeight: 1.6 }}>
              <strong>Billed & Shipped To:</strong><br />
              {invoiceOrder.customerDetails?.fullName} ({user?.usn || 'Student'})<br />
              {invoiceOrder.deliveryAddress?.street}, {invoiceOrder.deliveryAddress?.city}, {invoiceOrder.deliveryAddress?.state} - {invoiceOrder.deliveryAddress?.pincode}<br />
              Phone: {invoiceOrder.customerDetails?.phone} | Payment: {invoiceOrder.paymentMethod}
            </div>

            <table className="data-table" style={{ marginBottom: 18 }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {(invoiceOrder.items || []).map((it, i) => (
                  <tr key={i}>
                    <td>{it.name}</td>
                    <td>{it.quantity}</td>
                    <td>₹{it.price}</td>
                    <td><strong>₹{it.price * it.quantity}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ textAlign: 'right', fontSize: '0.95rem', lineHeight: 1.8, borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
              <div>Items Subtotal: <strong>₹{invoiceOrder.subtotal}</strong></div>
              {invoiceOrder.discountAmount > 0 && (
                <div style={{ color: '#16a34a' }}>
                  Promo Discount ({invoiceOrder.couponCode}): <strong>-₹{invoiceOrder.discountAmount}</strong>
                </div>
              )}
              <div>Delivery Charges: <strong>{invoiceOrder.deliveryFee === 0 ? 'FREE' : `₹${invoiceOrder.deliveryFee}`}</strong></div>
              <div style={{ fontSize: '1.2rem', color: '#2563eb', marginTop: 4 }}>
                Grand Total: <strong>₹{invoiceOrder.totalAmount}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
              <button type="button" onClick={() => window.print()} className="btn btn-primary">
                <Printer size={16} /> <span>Print / Save as PDF</span>
              </button>
              <button type="button" onClick={() => setInvoiceOrder(null)} className="btn btn-outline">
                <X size={16} /> <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
