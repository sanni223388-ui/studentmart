import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Sidebar from './components/Sidebar';
import LandingHome from './pages/LandingHome';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import TrackOrder from './pages/TrackOrder';
import Wishlist from './pages/Wishlist';
import SellUsedItem from './pages/SellUsedItem';
import AdminDashboard from './pages/AdminDashboard';

function PublicOnlyHome() {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/store'} replace />;
  }
  return <LandingHome />;
}

function GuestOnlyRoute({ children }) {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/store'} replace />;
  }
  return children;
}

function AuthenticatedLayout({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="dashboard-shell">
      <Sidebar />
      <main className="workspace-main">{children}</main>
    </div>
  );
}

function TrackOrderRoute() {
  const { user } = useAuth();
  if (user) {
    return (
      <div className="dashboard-shell">
        <Sidebar />
        <main className="workspace-main"><TrackOrder /></main>
      </div>
    );
  }
  return <TrackOrder />;
}

function AdminOnlyRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/store" replace />;
  return (
    <div className="dashboard-shell">
      <Sidebar />
      <main className="workspace-main">{children}</main>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("studentmart_theme") || "dark");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("studentmart_theme", theme);
  }, [theme]);

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Home Screen & URL-Synced Section Routes */}
            <Route path="/" element={<PublicOnlyHome />} />
            <Route path="/deals" element={<PublicOnlyHome />} />
            <Route path="/categories" element={<PublicOnlyHome />} />
            <Route path="/why-us" element={<PublicOnlyHome />} />
            <Route path="/contact" element={<PublicOnlyHome />} />

            {/* Live Order Tracker (Works both before login via Order ID and inside Student Sidebar) */}
            <Route path="/track-order" element={<TrackOrderRoute />} />

            {/* Standalone Login & Register Screens */}
            <Route path="/login" element={<GuestOnlyRoute><Login /></GuestOnlyRoute>} />
            <Route path="/register" element={<GuestOnlyRoute><Register /></GuestOnlyRoute>} />

            {/* Login-Protected Student & Store Screens */}
            <Route path="/store" element={<AuthenticatedLayout><Home /></AuthenticatedLayout>} />
            <Route path="/product/:id" element={<AuthenticatedLayout><ProductDetails /></AuthenticatedLayout>} />
            <Route path="/cart" element={<AuthenticatedLayout><Cart /></AuthenticatedLayout>} />
            <Route path="/checkout" element={<AuthenticatedLayout><Checkout /></AuthenticatedLayout>} />
            <Route path="/orders" element={<AuthenticatedLayout><Orders /></AuthenticatedLayout>} />
            <Route path="/wishlist" element={<AuthenticatedLayout><Wishlist /></AuthenticatedLayout>} />
            <Route path="/sell" element={<AuthenticatedLayout><SellUsedItem /></AuthenticatedLayout>} />
            <Route path="/profile" element={<AuthenticatedLayout><Profile /></AuthenticatedLayout>} />

            {/* Admin-Protected Control Center */}
            <Route path="/admin" element={<AdminOnlyRoute><AdminDashboard /></AdminOnlyRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
          <button
        type="button"
        className="sm-theme-toggle"
        onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        title="Switch Dark / Light Mode"
      >
        {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>
</AuthProvider>
  );
}
