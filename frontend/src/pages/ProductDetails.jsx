import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Star, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import api, { resolveImageUrl } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const loadProduct = () => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    const res = await api.post(`/products/${id}/reviews`, { rating, comment });
    setProduct(res.data.product);
    setComment('');
    setReviewMsg('Thank you! Your review has been published.');
    setTimeout(() => setReviewMsg(''), 3000);
  };

  if (!product) return <div className="workspace-page">Loading product...</div>;

  return (
    <div className="workspace-page">
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', marginBottom: 16 }}>
        <ArrowLeft size={16} /> Back to Store
      </Link>

      <div className="details-grid">
        <div className="details-image-card">
          <img src={resolveImageUrl(product.image)} alt={product.name} />
        </div>

        <div className="card">
          <span className="product-category">{product.category}</span>
          <h1 style={{ fontSize: '1.65rem', margin: '6px 0 10px' }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" /> {product.rating || 4.7}
            </span>
            <span className="muted">({product.reviews?.length || 0} student reviews)</span>
            <span className="count-pill">{product.condition || 'New'}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
            <span className="details-price">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice > product.price && (
              <span className="price-original">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>

          <p className="muted" style={{ marginBottom: 14 }}>{product.description}</p>
          <p style={{ fontSize: '0.86rem', marginBottom: 8 }}><strong>Seller:</strong> {product.sellerName || 'StudentMart Official'}</p>
          <p style={{ fontSize: '0.86rem', color: product.stock <= 5 ? '#dc2626' : '#16a34a', fontWeight: 700 }}>
            {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Out of Stock'}
          </p>

          <div className="details-actions">
            <div className="qty-selector">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock || 10, q + 1))}>+</button>
            </div>
            <button
              disabled={product.stock <= 0}
              onClick={async () => {
                await addToCart(product._id, qty);
                navigate('/cart');
              }}
              className="btn btn-primary"
            >
              <ShoppingCart size={18} /> Add to Cart & Checkout
            </button>
          </div>

          <div style={{ marginTop: 18, padding: 12, background: '#f8fafc', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: '#475569' }}>
            <ShieldCheck size={18} color="#2563eb" /> Verified Campus Quality & Instant Invoice Generation
          </div>
        </div>
      </div>

      {/* Verified Student Ratings & Reviews Section */}
      <div className="admin-products-layout" style={{ marginTop: 24 }}>
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <MessageSquarePlus size={18} color="#2563eb" /> Write a Student Review
          </h3>
          {reviewMsg && <div className="alert alert-success">{reviewMsg}</div>}
          <form onSubmit={submitReview} className="form-grid">
            <div className="form-group">
              <label>Star Rating (1 to 5)</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                <option value={5}>★★★★★ (5 - Excellent)</option>
                <option value={4}>★★★★☆ (4 - Very Good)</option>
                <option value={3}>★★★☆☆ (3 - Good)</option>
                <option value={2}>★★☆☆☆ (2 - Fair)</option>
                <option value={1}>★☆☆☆☆ (1 - Poor)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Your Feedback *</label>
              <textarea
                rows="3"
                placeholder="Share how helpful this book, lab kit, or gadget was for your coursework..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Publish Review</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Student Reviews ({product.reviews?.length || 0})</h3>
          {!product.reviews?.length ? (
            <p className="muted">No reviews yet. Be the first student to review this item!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {product.reviews.map((r, i) => (
                <div key={i} style={{ padding: 14, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{r.userName}</strong>
                    <span style={{ color: '#d97706', fontWeight: 700 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: '#334155' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
