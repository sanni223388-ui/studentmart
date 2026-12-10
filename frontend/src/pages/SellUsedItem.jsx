import React, { useState, useEffect } from 'react';
import { Tag, CheckCircle2, Clock } from 'lucide-react';
import api, { resolveImageUrl } from '../api';

const CATEGORIES = ['Textbooks & Notes', 'Electronics & Gadgets', 'Lab & Engineering Kits', 'Hostel & Study Essentials', 'Bags & Accessories'];

export default function SellUsedItem() {
  const [myListings, setMyListings] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: CATEGORIES[0],
    condition: 'Used - Like New',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
  });
  const [imageFile, setImageFile] = useState(null);
  const [msg, setMsg] = useState('');

  const loadListings = () => {
    api.get('/products/my-listings').then((res) => setMyListings(res.data));
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('imageFile', imageFile);

    const res = await api.post('/products/student-listing', fd);
    setMsg(res.data.message);
    setForm({ ...form, name: '', description: '', price: '' });
    setImageFile(null);
    loadListings();
  };

  return (
    <div className="workspace-page">
      <div className="section-title-row">
        <h1>Sell Used Textbooks & Engineering Kits</h1>
        <span className="count-pill">Peer-to-Peer Campus Exchange</span>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="admin-products-layout">
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Tag size={18} color="#2563eb" /> List Your Used Item
          </h3>
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label>Item Title *</label>
              <input placeholder="e.g., 4th Sem DAA Textbook + Lab Record" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Condition *</label>
                <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                  <option>Used - Like New</option>
                  <option>Used - Good</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Selling Price (₹) *</label>
                <input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" min="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Upload Item Photo</label>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
            <div className="form-group">
              <label>Description & Pickup Spot on Campus *</label>
              <textarea rows="3" placeholder="Mention edition, condition, and campus pickup location..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Submit Listing for Approval</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>My Submitted Listings ({myListings.length})</h3>
          {!myListings.length ? (
            <p className="muted">You haven’t listed any second-hand items yet.</p>
          ) : (
            <table className="data-table">
              <thead><tr><th>Item</th><th>Price</th><th>Condition</th><th>Status</th></tr></thead>
              <tbody>
                {myListings.map((item) => (
                  <tr key={item._id}>
                    <td><div className="table-prod"><img src={resolveImageUrl(item.image)} alt="" /><span>{item.name}</span></div></td>
                    <td>₹{item.price}</td>
                    <td>{item.condition}</td>
                    <td>
                      {item.isApproved ? (
                        <span style={{ color: '#16a34a', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle2 size={14} /> Live in Store
                        </span>
                      ) : (
                        <span style={{ color: '#d97706', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={14} /> Pending Admin Approval
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
