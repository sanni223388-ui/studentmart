import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Check, Heart, Eye } from 'lucide-react';
import { resolveImageUrl } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, wishlist = [], onToggleWishlist }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const isWishlisted = wishlist.includes(product._id);

  const handleAdd = async (e) => {
    e.preventDefault();
    await addToCart(product._id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        <Link to={`/product/${product._id}`}>
          <img src={resolveImageUrl(product.image)} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {discount > 0 && <span className="discount-badge">-{discount}%</span>}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(product._id)}
            className={`wish-btn ${isWishlisted ? 'active' : ''}`}
            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <Heart size={16} fill={isWishlisted ? '#ef4444' : 'none'} color={isWishlisted ? '#ef4444' : '#475569'} />
          </button>
        )}
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating">
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            {product.rating || 4.7}
          </span>
        </div>

        <Link to={`/product/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice > product.price && (
              <span className="price-original">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>

          <div className="card-actions">
            <Link to={`/product/${product._id}`} className="icon-btn" title="View Details">
              <Eye size={16} />
            </Link>
            <button
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className={`btn btn-sm ${added ? 'btn-success' : 'btn-primary'}`}
            >
              {product.stock <= 0 ? (
                'Out of Stock'
              ) : added ? (
                <>
                  <Check size={15} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={15} />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
