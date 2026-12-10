import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Tag,
  Sparkles,
  BookOpen,
  Cpu,
  LampDesk,
  Backpack,
  Star,
  Phone,
  Mail,
  MapPin,
  TicketPercent,
  Zap,
  RotateCcw,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { path: '/', sectionId: 'top', label: 'Home' },
  { path: '/deals', sectionId: 'deals', label: 'Top Deals' },
  { path: '/categories', sectionId: 'categories', label: 'Shop by Category' },
  { path: '/why-us', sectionId: 'why-us', label: 'Why StudentMart' },
  { path: '/contact', sectionId: 'contact', label: 'Contact Us' }
];

const SHOWCASE_PRODUCTS = [
  {
    name: 'Casio FX-991CW Scientific Calculator',
    category: 'Electronics & Gadgets',
    price: 1295,
    mrp: 1595,
    discount: '19% OFF',
    rating: '4.8',
    tag: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Arduino Uno R3 + 37-in-1 IoT Sensor Kit',
    category: 'Lab & Engineering Kits',
    price: 1450,
    mrp: 1999,
    discount: '27% OFF',
    rating: '4.7',
    tag: 'Deal of the Day',
    image: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: '65% Mechanical Coding Keyboard (Red Switch)',
    category: 'Electronics & Gadgets',
    price: 2199,
    mrp: 2999,
    discount: '27% OFF',
    rating: '4.9',
    tag: 'Top Rated',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'DSA in Java Placement Handbook + Notes',
    category: 'Textbooks & Notes',
    price: 349,
    mrp: 499,
    discount: '30% OFF',
    rating: '4.9',
    tag: 'Exam Essential',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80'
  }
];

export default function LandingHome() {
  const { user } = useAuth();
  const location = useLocation();
  const dashboardRoute = user ? (user.role === 'admin' ? '/admin' : '/store') : '/login';

  useEffect(() => {
    const matched = NAV_ITEMS.find((item) => item.path === location.pathname);
    if (!matched || matched.sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(matched.sectionId);
    if (el) {
      const topOffset = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  }, [location.pathname]);

  return (
    <div id="top" style={{ minHeight: '100vh', background: '#f1f5f9', color: '#0f172a' }}>
      {/* Top Promo Strip */}
      <div
        style={{
          background: '#0f172a',
          color: '#f8fafc',
          fontSize: '0.78rem',
          padding: '7px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8
        }}
      >
        <span>
          <Zap size={13} style={{ verticalAlign: 'middle', color: '#facc15', marginRight: 5 }} />
          <strong>CAMPUS FLASH SALE:</strong> Extra 10% OFF with code <strong style={{ color: '#38bdf8' }}>STUDENT10</strong> • Free Hostel Delivery above ₹499
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <span><Phone size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Support: +91 98450 72410</span>
          <span><MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Bengaluru Campus Delivery</span>
        </span>
      </div>

      {/* Main Sticky E-Commerce Header */}
      <header
        style={{
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '12px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          flexWrap: 'wrap',
          gap: 12,
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)'
        }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div className="brand-logo"><ShoppingBag size={20} /></div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>StudentMart</div>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f59e0b', letterSpacing: '0.06em' }}>
              CAMPUS SUPERSTORE
            </div>
          </div>
        </Link>

        {/* Navigation Bar Updating Browser URL Route Directly */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: '#f1f5f9',
            padding: 5,
            borderRadius: 12,
            border: '1px solid #e2e8f0'
          }}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => ({
                position: 'relative',
                padding: '8px 15px',
                borderRadius: 8,
                fontSize: '0.88rem',
                fontWeight: 700,
                color: isActive ? '#ffffff' : '#475569',
                background: isActive ? '#2563eb' : 'transparent',
                boxShadow: isActive ? '0 2px 8px rgba(37, 99, 235, 0.35)' : 'none',
                transition: 'all 0.18s ease'
              })}
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: -5,
                        left: '20%',
                        width: '60%',
                        height: 3,
                        borderRadius: 99,
                        background: '#1d4ed8'
                      }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/track-order" className="btn btn-outline"><Truck size={15} /><span>Track Order</span></Link>
          <Link to="/login" className="btn btn-outline">Sign In</Link>
          <Link to="/register" className="btn btn-primary">
            <span>Register</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* Hero Mega-Banner */}
      <section
        style={{
          background: 'linear-gradient(120deg, #172554 0%, #1d4ed8 55%, #2563eb 100%)',
          color: '#ffffff',
          padding: '56px 36px'
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 36, alignItems: 'center' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#facc15',
                color: '#0f172a',
                fontWeight: 800,
                fontSize: '0.75rem',
                padding: '5px 12px',
                borderRadius: 99,
                marginBottom: 16
              }}
            >
              <Sparkles size={14} /> BIG SEMESTER SALE • UP TO 40% OFF
            </div>

            <h1 style={{ fontSize: '2.75rem', fontWeight: 800, lineHeight: 1.12, marginBottom: 16 }}>
              Books, Lab Kits & Tech Gear Delivered Straight to Your Hostel.
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.92)', marginBottom: 28, maxWidth: 560, lineHeight: 1.6 }}>
              Shop verified calculators, Arduino kits, mechanical keyboards, and semester notes at student-only prices.
              Sign in with your student account to unlock the store and claim instant coupons.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link
                to={dashboardRoute}
                className="btn btn-lg"
                style={{ background: '#facc15', color: '#0f172a', fontWeight: 800, boxShadow: '0 8px 20px rgba(250, 204, 21, 0.35)' }}
              >
                <Lock size={17} />
                <span>Sign In to Shop Now</span>
              </Link>
              <Link
                to="/register"
                className="btn btn-lg"
                style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.35)' }}
              >
                <span>Create Free Student Account</span>
              </Link>
            </div>
          </div>

          {/* Coupon Vault Card */}
          <div
            style={{
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: 20,
              padding: 24,
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <TicketPercent size={20} color="#2563eb" /> Exclusive Coupon Vault
              </span>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: 99 }}>
                ACTIVE TODAY
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { code: 'STUDENT10', offer: 'Flat 10% OFF on orders above ₹200', color: '#eff6ff', border: '#bfdbfe' },
                { code: 'ATRIA50', offer: 'Instant ₹50 OFF on all campus orders', color: '#fefce8', border: '#fef08a' },
                { code: 'LAB20', offer: '20% OFF on Engineering & IoT Lab Kits', color: '#f0fdf4', border: '#bbf7d0' }
              ].map((c) => (
                <div
                  key={c.code}
                  style={{
                    background: c.color,
                    border: `1px dashed ${c.border}`,
                    borderRadius: 12,
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: '#1e3a8a', fontSize: '0.92rem' }}>{c.code}</div>
                    <div style={{ fontSize: '0.78rem', color: '#475569' }}>{c.offer}</div>
                  </div>
                  <Link to="/login" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb' }}>
                    Claim →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Deals of the Day Showcase */}
      <section id="deals" style={{ maxWidth: 1180, margin: '36px auto 0', padding: '0 24px', scrollMarginTop: 92 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Deals of the Day</h2>
              <p className="muted" style={{ fontSize: '0.86rem' }}>Sign in to unlock member pricing, add to cart & order</p>
            </div>
            <Link to="/login" className="btn btn-primary btn-sm">
              <span>Sign In to View All Deals</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
            {SHOWCASE_PRODUCTS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  overflow: 'hidden',
                  background: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ position: 'relative', height: 175, background: '#f8fafc' }}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    loading="lazy"
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      background: '#dc2626',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '4px 9px',
                      borderRadius: 6
                    }}
                  >
                    {item.discount}
                  </span>
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      right: 10,
                      background: 'rgba(15, 23, 42, 0.82)',
                      color: '#facc15',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 6
                    }}
                  >
                    {item.tag}
                  </span>
                </div>

                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#2563eb' }}>{item.category}</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, background: '#16a34a', color: '#ffffff', padding: '2px 7px', borderRadius: 5, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        {item.rating} <Star size={11} fill="#ffffff" />
                      </span>
                    </div>
                    <h4 style={{ fontSize: '0.96rem', marginBottom: 10, lineHeight: 1.35 }}>{item.name}</h4>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                      <strong style={{ fontSize: '1.2rem', color: '#0f172a' }}>₹{item.price.toLocaleString('en-IN')}</strong>
                      <span style={{ fontSize: '0.84rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                        ₹{item.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <Link to="/login" className="btn btn-primary btn-block btn-sm">
                      <Lock size={14} />
                      <span>Sign In to Buy</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category Grid */}
      <section id="categories" style={{ maxWidth: 1180, margin: '28px auto 0', padding: '0 24px', scrollMarginTop: 92 }}>
        <div className="section-title-row">
          <h2>Shop by Department</h2>
          <Link to="/login" style={{ color: '#2563eb', fontWeight: 700, fontSize: '0.9rem' }}>
            Explore All Categories →
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {[
            { icon: <BookOpen size={24} />, title: 'Textbooks & Exam Guides', sub: 'Starting at ₹199', bg: '#eff6ff', color: '#2563eb' },
            { icon: <Cpu size={24} />, title: 'Engineering & IoT Lab Kits', sub: 'Up to 35% Off', bg: '#f0fdf4', color: '#16a34a' },
            { icon: <LampDesk size={24} />, title: 'Hostel & Study Essentials', sub: 'Lamps, Organizers & More', bg: '#fefce8', color: '#ca8a04' },
            { icon: <Backpack size={24} />, title: 'Laptop Backpacks & Gear', sub: 'Water-Resistant & Anti-Theft', bg: '#faf5ff', color: '#7c3aed' }
          ].map((cat, i) => (
            <Link
              key={i}
              to="/login"
              className="card"
              style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 16, transition: 'transform 0.15s ease' }}
            >
              <div style={{ width: 52, height: 52, borderRadius: 14, background: cat.bg, color: cat.color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {cat.icon}
              </div>
              <div>
                <h4 style={{ marginBottom: 3 }}>{cat.title}</h4>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: cat.color }}>{cat.sub}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Shop With Us */}
      <section id="why-us" style={{ maxWidth: 1180, margin: '28px auto 0', padding: '0 24px', scrollMarginTop: 92 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div className="card" style={{ marginBottom: 0, display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="stat-icon blue"><Truck size={22} /></div>
            <div>
              <h4>Fast Campus Delivery</h4>
              <p className="muted" style={{ fontSize: '0.83rem' }}>Free doorstep hostel & campus delivery on orders ₹499+</p>
            </div>
          </div>
          <div className="card" style={{ marginBottom: 0, display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="stat-icon green"><ShieldCheck size={22} /></div>
            <div>
              <h4>100% Verified Products</h4>
              <p className="muted" style={{ fontSize: '0.83rem' }}>Genuine calculators, lab components & peer-checked books</p>
            </div>
          </div>
          <div className="card" style={{ marginBottom: 0, display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="stat-icon purple"><Tag size={22} /></div>
            <div>
              <h4>Buy & Sell Used Kits</h4>
              <p className="muted" style={{ fontSize: '0.83rem' }}>Resell your previous semester books to juniors easily</p>
            </div>
          </div>
          <div className="card" style={{ marginBottom: 0, display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="stat-icon orange"><RotateCcw size={22} /></div>
            <div>
              <h4>Easy Order Cancellation</h4>
              <p className="muted" style={{ fontSize: '0.83rem' }}>Cancel anytime before dispatch with instant GST invoice</p>
            </div>
          </div>
        </div>
      </section>

      {/* Website Holder Contact & Store Footer */}
      <footer
        id="contact"
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          marginTop: 48,
          padding: '48px 36px 28px',
          scrollMarginTop: 92
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 32, paddingBottom: 32, borderBottom: '1px solid #1e293b' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div className="brand-logo"><ShoppingBag size={20} /></div>
              <strong style={{ fontSize: '1.25rem', color: '#ffffff' }}>StudentMart</strong>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.65 }}>
              Your trusted campus e-commerce destination for textbooks, electronics, engineering lab kits, and hostel essentials.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', marginBottom: 14, fontSize: '1rem' }}>Website Owner & Support</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.88rem', color: '#cbd5e1' }}>
              <div><strong>Managed By:</strong> Sanni Kumar (Founder & Store Admin)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} color="#38bdf8" />
                <a href="tel:+919845072410" style={{ color: '#38bdf8', fontWeight: 700 }}>+91 98450 72410</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} color="#38bdf8" />
                <a href="mailto:support@studentmart.in" style={{ color: '#cbd5e1' }}>support@studentmart.in</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={15} color="#38bdf8" />
                <span>Atria Institute of Technology Campus, Hebbal, Bengaluru</span>
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', marginBottom: 14, fontSize: '1rem' }}>Quick Access</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to="/login" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                Sign In to Student / Admin Portal
              </Link>
              <Link to="/register" className="btn" style={{ background: '#1e293b', color: '#ffffff', justifyContent: 'center' }}>
                Register New Student Account
              </Link>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1180, margin: '20px auto 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontSize: '0.8rem', color: '#64748b' }}>
          <span>© {new Date().getFullYear()} StudentMart Campus Store • Owned & Operated by Sanni Kumar</span>
          <span>Customer Care: +91 98450 72410 (Mon – Sat, 9:00 AM – 8:00 PM)</span>
        </div>
      </footer>
    </div>
  );
}
