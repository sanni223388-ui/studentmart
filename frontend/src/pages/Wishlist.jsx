import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState(() =>
    JSON.parse(localStorage.getItem('studentmart_wishlist') || '[]')
  );

  useEffect(() => {
    api.get('/products').then((res) => setProducts(res.data));
  }, []);

  const toggleWishlist = (productId) => {
    const updated = wishlist.filter((id) => id !== productId);
    setWishlist(updated);
    localStorage.setItem('studentmart_wishlist', JSON.stringify(updated));
  };

  const savedProducts = products.filter((p) => wishlist.includes(p._id));

  return (
    <div className="workspace-page">
      <div className="section-title-row">
        <h1>Saved Wishlist</h1>
        <span className="count-pill">{savedProducts.length} saved</span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="empty-state">
          <Heart size={38} className="muted" />
          <h3>Your wishlist is empty</h3>
          <p>Click the heart icon on any product in the store to save it for later.</p>
          <Link to="/" className="btn btn-primary">Browse Store</Link>
        </div>
      ) : (
        <div className="product-grid">
          {savedProducts.map((p) => (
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
