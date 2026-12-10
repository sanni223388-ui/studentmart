import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, Sparkles, Truck, ShieldCheck, Tag, RefreshCw } from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  'All',
  'Textbooks & Notes',
  'Electronics & Gadgets',
  'Lab & Engineering Kits',
  'Hostel & Study Essentials',
  'Bags & Accessories'
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlist, setWishlist] = useState(() =>
    JSON.parse(localStorage.getItem('studentmart_wishlist') || '[]')
  );

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/products', { params: { search, category, sort } });
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Cannot connect to backend server at http://127.0.0.1:4000. Make sure "node server.js" is running in your backend terminal.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, sort]);

  const toggleWishlist = (productId) => {
    const updated = wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];
    setWishlist(updated);
    localStorage.setItem('studentmart_wishlist', JSON.stringify(updated));
  };

  return (
    <div className="workspace-page">
      <div className="store-banner">
        <div>
          <span className="banner-chip"><Sparkles size={13} /> CAMPUS STORE</span>
          <h1>Everything You Need for College, Labs & Hostel Life</h1>
          <p>Verified student pricing, instant cart sync, and real-time campus delivery tracking.</p>
        </div>
        <div className="banner-badges">
          <div><Tag size={16} /> Up to 40% Off</div>
          <div><Truck size={16} /> Free Delivery ₹499+</div>
          <div><ShieldCheck size={16} /> Quality Verified</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search textbooks, calculators, Arduino kits, keyboards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="sort-box">
          <ArrowUpDown size={16} />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Sort: Featured</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
          </select>
        </div>
      </div>

      <div className="category-bar">
        <span className="filter-label"><SlidersHorizontal size={15} /> Categories:</span>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`cat-pill ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="section-title-row">
        <h2>{category === 'All' ? 'All Campus Products' : category}</h2>
        <span className="count-pill">{products.length} items</span>
      </div>

      {error && (
        <div className="alert alert-error" style={{ justifyContent: 'space-between' }}>
          <span>{error}</span>
          <button type="button" onClick={fetchProducts} className="btn btn-outline btn-sm">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card"><p className="muted">Loading campus products...</p></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h3>No matching products found</h3>
          <p>If you just started the backend, click Retry or reset your search/category filters.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setSort('newest');
              fetchProducts();
            }}
          >
            Reset & Reload Products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}
