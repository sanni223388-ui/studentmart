import React, { createContext, useContext, useState } from 'react';
import api from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Always start logged out on a fresh app load so Home Screen (/) opens first before Login
  const [user, setUser] = useState(null);

  const loginSuccess = (token, userData) => {
    localStorage.setItem('studentmart_token', token);
    sessionStorage.setItem('studentmart_user', JSON.stringify(userData));
    setUser(userData);
  };

  const updateUser = (userData) => {
    sessionStorage.setItem('studentmart_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    localStorage.removeItem('studentmart_token');
    sessionStorage.removeItem('studentmart_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginSuccess, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
