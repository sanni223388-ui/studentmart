import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Trash2, Users, Package, ShoppingBag, IndianRupee, CheckCircle2, AlertTriangle, Download, PlusCircle } from 'lucide-react';
import api, { resolveImageUrl } from '../api';

const CATEGORIES = ['Textbooks & Notes', 'Electronics & Gadgets', 'Lab & Engineering Kits', 'Hostel & Study Essentials', 'Bags & Accessories'];
const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';

  const [stats, setStats] = useState({ totalUsers: 0, totalProducts: 0, totalOrders: 0, totalRevenue: 0, lowStockCount: 0, pendingApprovals: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [toast, setToast] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({ name: '', description: '', price: '', originalPrice: '', category: CATEGORIES[0], image: '', stock: 20, badge: 'Campus Pick' });
  const [couponForm, setCouponForm] = useState({ code: '', discountType: 'percent', discountValue: 15, minOrder: 300 });
  const [imageFile, setImageFile] = useState(null);

  const notify = (t) => { setToast(t); setTimeout(() => setToast(''), 2500); };

  const load = async () => {
    const [s, p, o, u, c] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/products', { params: { includePending: 'true' } }),
      api.get('/admin/orders'),
      api.get('/admin/users'),
      api.get('/admin/coupons')
    ]);
    setStats(s.data); setProducts(p.data); setOrders(o.data); setUsers(u.data); setCoupons(c.data);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', description: '', price: '', originalPrice: '', category: CATEGORIES[0], image: '', stock: 20, badge: 'Campus Pick' });
    setImageFile(null);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('imageFile', imageFile);

    if (editingId) {
      await api.put(`/products/${editingId}`, fd);
      notify('Product updated!');
    } else {
      await api.post('/products', fd);
      notify('Product added!');
    }
    resetForm();
    load();
  };

  const handleRestock = async (product) => {
    await api.put(`/products/${product._id}`, { stock: product.stock + 10 });
    notify(`Restocked +10 units for "${product.name}"`);
    load();
  };

  const handleApproveListing = async (productId) => {
    await api.put(`/products/${productId}`, { isApproved: true });
    notify('Student listing approved and published to Store!');
    load();
  };

  const exportOrdersCsv = () => {
    const headers = ['OrderNumber', 'Customer', 'Phone', 'City', 'Subtotal', 'Discount', 'Total', 'Status', 'Date'];
    const rows = orders.map(o => [
      o.orderNumber,
      `"${o.customerDetails?.fullName || ''}"`,
      o.customerDetails?.phone || '',
      `"${o.deliveryAddress?.city || ''}"`,
      o.subtotal,
      o.discountAmount || 0,
      o.totalAmount,
      o.status,
      new Date(o.createdAt).toISOString().split('T')[0]
    ].join(','));
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudentMart-Orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="workspace-page">
      <div className="section-title-row">
        <h1>Admin Control Center</h1>
        <span className="role-pill">ADMINISTRATOR</span>
      </div>

      {toast && <div className="alert alert-success"><CheckCircle2 size={16} /> <span>{toast}</span></div>}

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><IndianRupee size={20} /></div><div><span>Total Revenue</span><h3>₹{stats.totalRevenue.toLocaleString('en-IN')}</h3></div></div>
        <div className="stat-card"><div className="stat-icon green"><ShoppingBag size={20} /></div><div><span>Total Orders</span><h3>{stats.totalOrders}</h3></div></div>
        <div className="stat-card"><div className="stat-icon amber"><AlertTriangle size={20} /></div><div><span>Low Stock Items (≤5)</span><h3>{stats.lowStockCount}</h3></div></div>
        <div className="stat-card"><div className="stat-icon purple"><Users size={20} /></div><div><span>Pending P2P Approvals</span><h3>{stats.pendingApprovals}</h3></div></div>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'overview' ? 'active' : ''} onClick={() => setSearchParams({ tab: 'overview' })}>Overview & Low Stock</button>
        <button className={tab === 'products' ? 'active' : ''} onClick={() => setSearchParams({ tab: 'products' })}>Products & P2P Approvals ({products.length})</button>
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setSearchParams({ tab: 'orders' })}>Orders & CSV ({orders.length})</button>
        <button className={tab === 'coupons' ? 'active' : ''} onClick={() => setSearchParams({ tab: 'coupons' })}>Promo Coupons ({coupons.length})</button>
        <button className={tab === 'users' ? 'active' : ''} onClick={() => setSearchParams({ tab: 'users' })}>Users ({users.length})</button>
      </div>

      {tab === 'overview' && (
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Low-Stock Inventory Alerts (Stock ≤ 5)</h3>
          <table className="data-table">
            <thead><tr><th>Product</th><th>Category</th><th>Remaining Stock</th><th>Quick Action</th></tr></thead>
            <tbody>
              {products.filter(p => p.stock <= 5).map(p => (
                <tr key={p._id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.category}</td>
                  <td style={{ color: '#dc2626', fontWeight: 800 }}>{p.stock} left</td>
                  <td><button onClick={() => handleRestock(p)} className="btn btn-primary btn-sm"><PlusCircle size={14} /> +10 Restock</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="admin-products-layout">
          <div className="card">
            <h3>{editingId ? 'Edit Product' : 'Add Official Product'}</h3>
            <form onSubmit={handleProductSubmit} className="form-grid" style={{ marginTop: 14 }}>
              <div className="form-group"><label>Product Name *</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Category *</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label>Badge</label><input value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })} /></div>
              </div>
              <div className="form-row-3">
                <div className="form-group"><label>Price (₹) *</label><input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
                <div className="form-group"><label>MRP (₹)</label><input type="number" value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} /></div>
                <div className="form-group"><label>Stock *</label><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Image URL</label><input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} /></div>
              <div className="form-group"><label>Upload Image</label><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
              <div className="form-group"><label>Description *</label><textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required /></div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Add Product'}</button>
                {editingId && <button type="button" onClick={resetForm} className="btn btn-outline">Cancel</button>}
              </div>
            </form>
          </div>

          <div className="card">
            <h3>Catalog & Student P2P Listings</h3>
            <table className="data-table">
              <thead><tr><th>Product</th><th>Seller / Status</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td><div className="table-prod"><img src={resolveImageUrl(p.image)} alt="" /><span>{p.name}</span></div></td>
                    <td>
                      <div style={{ fontSize: '0.8rem' }}>{p.sellerName || 'Official'}</div>
                      {!p.isApproved && <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.75rem' }}>Pending Approval</span>}
                    </td>
                    <td>₹{p.price}</td>
                    <td style={{ color: p.stock <= 5 ? '#dc2626' : 'inherit', fontWeight: p.stock <= 5 ? 800 : 400 }}>{p.stock}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!p.isApproved && (
                          <button onClick={() => handleApproveListing(p._id)} className="btn btn-success btn-sm">Approve</button>
                        )}
                        <button onClick={() => handleRestock(p)} className="btn btn-outline btn-sm" title="Add +10 Stock">+10</button>
                        <button onClick={() => { setEditingId(p._id); setForm({ name: p.name, description: p.description, price: p.price, originalPrice: p.originalPrice || '', category: p.category, image: p.image, stock: p.stock, badge: p.badge || '' }); }} className="icon-btn"><Pencil size={15} /></button>
                        <button onClick={async () => { await api.delete(`/products/${p._id}`); notify('Deleted'); load(); }} className="icon-btn danger"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3>All Customer Orders</h3>
            <button onClick={exportOrdersCsv} className="btn btn-primary btn-sm"><Download size={15} /> Export Orders CSV</button>
          </div>
          <table className="data-table">
            <thead><tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.customerDetails?.fullName}<br /><small className="muted">{o.deliveryAddress?.city}</small></td>
                  <td><strong>₹{o.totalAmount}</strong></td>
                  <td>
                    <select className="status-select" value={o.status} onChange={async (e) => { await api.put(`/admin/orders/${o._id}/status`, { status: e.target.value }); notify('Status updated'); load(); }}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coupons' && (
        <div className="admin-products-layout">
          <div className="card">
            <h3>Create Promo Coupon</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.post('/admin/coupons', couponForm);
                setCouponForm({ code: '', discountType: 'percent', discountValue: 15, minOrder: 300 });
                notify('Coupon created!');
                load();
              }}
              className="form-grid"
              style={{ marginTop: 12 }}
            >
              <div className="form-group"><label>Coupon Code *</label><input placeholder="e.g., EXAM25" value={couponForm.code} onChange={e => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required /></div>
              <div className="form-row">
                <div className="form-group">
                  <label>Discount Type</label>
                  <select value={couponForm.discountType} onChange={e => setCouponForm({ ...couponForm, discountType: e.target.value })}>
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div className="form-group"><label>Value *</label><input type="number" value={couponForm.discountValue} onChange={e => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })} required /></div>
              </div>
              <div className="form-group"><label>Minimum Order Amount (₹)</label><input type="number" value={couponForm.minOrder} onChange={e => setCouponForm({ ...couponForm, minOrder: Number(e.target.value) })} /></div>
              <button type="submit" className="btn btn-primary">Create Coupon</button>
            </form>
          </div>

          <div className="card">
            <h3>Active Student Coupons</h3>
            <table className="data-table">
              <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Action</th></tr></thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c._id}>
                    <td><strong>{c.code}</strong></td>
                    <td>{c.discountType === 'percent' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}</td>
                    <td>₹{c.minOrder}</td>
                    <td><button onClick={async () => { await api.delete(`/admin/coupons/${c._id}`); notify('Coupon removed'); load(); }} className="icon-btn danger"><Trash2 size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card">
          <h3>Registered Users</h3>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>USN</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.usn || '—'}</td>
                  <td><span className="status-badge">{u.role}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={async () => { await api.put(`/admin/users/${u._id}/role`, { role: u.role === 'admin' ? 'student' : 'admin' }); notify('Role updated'); load(); }} className="btn btn-outline btn-sm">Toggle Role</button>
                      <button onClick={async () => { await api.delete(`/admin/users/${u._id}`); notify('User deleted'); load(); }} className="icon-btn danger"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
