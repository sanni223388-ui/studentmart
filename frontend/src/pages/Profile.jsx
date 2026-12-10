import React, { useState, useEffect } from 'react';
import { Navigation, Loader2, Save, Lock } from 'lucide-react';
import api, { resolveImageUrl } from '../api';
import { useAuth } from '../context/AuthContext';
import { detectCurrentAddress } from '../utils/location';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', college: '', usn: '', street: '', city: '', state: '', pincode: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api.get('/profile').then((res) => {
      const u = res.data;
      updateUser(u);
      setForm({
        name: u.name || '',
        phone: u.phone || '',
        college: u.college || '',
        usn: u.usn || '',
        street: u.address?.street || '',
        city: u.address?.city || '',
        state: u.address?.state || '',
        pincode: u.address?.pincode || ''
      });
    });
  }, []);

  const handleAutoDetect = async () => {
    setMsg({ type: '', text: '' });
    try {
      setLocating(true);
      const detected = await detectCurrentAddress();
      setForm((prev) => ({
        ...prev,
        street: detected.street || prev.street,
        city: detected.city || prev.city,
        state: detected.state || prev.state,
        pincode: detected.pincode || prev.pincode
      }));
      setMsg({ type: 'success', text: 'Location detected! Click "Save Profile" to store it.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLocating(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await api.put('/profile', {
      ...form,
      address: { street: form.street, city: form.city, state: form.state, pincode: form.pincode }
    });
    updateUser(res.data.user);
    setMsg({ type: 'success', text: 'Profile and address saved successfully!' });
  };

  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profile/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Password updated successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Password update failed' });
    }
  };

  const uploadPic = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await api.post('/profile/avatar', fd);
    updateUser(res.data.user);
    setMsg({ type: 'success', text: 'Profile picture uploaded!' });
  };

  return (
    <div className="workspace-page">
      <div className="section-title-row">
        <h1>My Profile & Saved Address</h1>
      </div>

      {msg.text && (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {msg.text}
        </div>
      )}

      <div className="profile-layout">
        <div className="card profile-summary-card">
          {user?.profilePicture ? (
            <img src={resolveImageUrl(user.profilePicture)} alt="" className="avatar-large" />
          ) : (
            <div className="avatar-placeholder">{user?.name?.[0]}</div>
          )}
          <h3>{user?.name}</h3>
          <p className="muted">{user?.email}</p>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: 4 }}>{user?.usn}</p>
          <label className="btn btn-outline btn-sm" style={{ marginTop: 14 }}>
            Upload Profile Photo
            <input type="file" accept="image/*" onChange={uploadPic} hidden />
          </label>
        </div>

        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <h3>Personal & Delivery Address Details</h3>
              <button
                type="button"
                onClick={handleAutoDetect}
                disabled={locating}
                className="btn btn-outline btn-sm"
                style={{ borderColor: '#2563eb', color: '#2563eb' }}
              >
                {locating ? <><Loader2 size={15} /> <span>Detecting...</span></> : <><Navigation size={15} /> <span>Auto-Fill via GPS</span></>}
              </button>
            </div>

            <form onSubmit={saveProfile} className="form-grid">
              <div className="form-row">
                <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Phone Number</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>USN / Student ID</label><input value={form.usn} onChange={e => setForm({ ...form, usn: e.target.value })} /></div>
                <div className="form-group"><label>College</label><input value={form.college} onChange={e => setForm({ ...form, college: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Street / Hostel Address</label><input value={form.street} onChange={e => setForm({ ...form, street: e.target.value })} /></div>
              <div className="form-row-3">
                <div className="form-group"><label>City</label><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div>
                <div className="form-group"><label>State</label><input value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} /></div>
                <div className="form-group"><label>Pincode</label><input value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} /></div>
              </div>
              <button type="submit" className="btn btn-primary"><Save size={16} /> <span>Save Profile</span></button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Lock size={17} /> Change Password
            </h3>
            <form onSubmit={changePw} className="form-row">
              <div className="form-group"><label>Current Password</label><input type="password" value={pw.currentPassword} onChange={e => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
              <div className="form-group"><label>New Password</label><input type="password" value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} required /></div>
              <button type="submit" className="btn btn-outline">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
