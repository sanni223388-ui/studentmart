import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl } from '../api';

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();
  if (!user) return <div className="container page"><div className="empty-state"><h3>Please login to view your cart</h3><Link to="/login" className="btn btn-primary">Login</Link></div></div>;

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 40;

  return (
    <div className="container page">
      <h1>Shopping Cart ({cart?.totalItems || 0})</h1>
      {!items.length ? <div className="empty-state"><h3>Cart is empty</h3><Link to="/" className="btn btn-primary">Shop Now</Link></div> : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(({ product, quantity }) => (
              <div key={product._id} className="cart-item-card">
                <img src={resolveImageUrl(product.image)} alt="" />
                <div className="cart-item-info"><div className="cart-item-title">{product.name}</div><div>₹{product.price} × {quantity}</div></div>
                <div className="cart-item-controls">
                  <div className="qty-selector">
                    <button onClick={() => updateQuantity(product._id, quantity - 1)}><Minus size={14} /></button>
                    <span>{quantity}</span>
                    <button onClick={() => updateQuantity(product._id, quantity + 1)}><Plus size={14} /></button>
                  </div>
                  <strong>₹{product.price * quantity}</strong>
                  <button onClick={() => removeFromCart(product._id)} className="icon-btn danger"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="card summary-card">
            <h3>Cart Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="summary-row"><span>Delivery</span><span>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
            <div className="summary-total"><span>Total</span><span>₹{subtotal + delivery}</span></div>
            <button onClick={() => navigate('/checkout')} className="btn btn-primary btn-block">Proceed to Checkout</button>
          </div>
        </div>
      )}
    </div>
  );
}
