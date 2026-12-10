import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';
const CartContext = createContext(null);
export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cart, setCart] = useState({ items: [], totalItems: 0, subtotal: 0 });
  const fetchCart = async () => {
    if (!token) return setCart({ items: [], totalItems: 0, subtotal: 0 });
    const res = await api.get('/cart');
    setCart(res.data);
  };
  useEffect(() => { fetchCart(); }, [token]);
  const addToCart = async (productId, quantity = 1) => { const res = await api.post('/cart/add', { productId, quantity }); setCart(res.data); };
  const updateQuantity = async (productId, quantity) => { const res = await api.put('/cart/update', { productId, quantity }); setCart(res.data); };
  const removeFromCart = async (productId) => { const res = await api.delete(`/cart/remove/${productId}`); setCart(res.data); };
  return <CartContext.Provider value={{ cart, fetchCart, addToCart, updateQuantity, removeFromCart }}>{children}</CartContext.Provider>;
};
export const useCart = () => useContext(CartContext);
