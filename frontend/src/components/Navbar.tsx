import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bike,
  ChefHat,
  ChevronRight,
  Lock,
  MapPin,
  Menu,
  Phone,
  Pizza,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  User as UserIcon,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp, getHomeRouteForRole } from '../context/AppContext';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ searchQuery, onSearchChange }) => {
  const {
    orderMode,
    setOrderMode,
    selectedBranch,
    setLocationModalOpen,
    cartCount,
    setCartOpen,
    user,
    setAuthModalOpen,
    logout,
    apiConnected,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <header className="cz-header">
        <div className="container-fluid px-3 px-xl-4 py-2">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 gap-xl-3">
            {/* Left: Orange Hamburger + Brand Logo + Joined DELIVERY | PICK-UP Toggle */}
            <div className="d-flex align-items-center gap-2 gap-md-3">
              <button
                type="button"
                className="cz-hamburger-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu drawer"
              >
                <Menu size={26} strokeWidth={2.6} />
              </button>

              <Link to="/" className="cz-brand-logo">
                <span className="cz-brand-icon">
                  <Pizza size={22} strokeWidth={2.5} />
                </span>
                <span>ServeStack</span>
              </Link>

              <div className="cz-mode-toggle d-none d-md-inline-flex">
                <button
                  type="button"
                  className={`cz-mode-btn ${orderMode === 'DELIVERY' ? 'active' : ''}`}
                  onClick={() => {
                    setOrderMode('DELIVERY');
                    setLocationModalOpen(true);
                  }}
                >
                  <Truck size={14} /> Delivery
                </button>
                <button
                  type="button"
                  className={`cz-mode-btn ${orderMode === 'PICKUP' ? 'active' : ''}`}
                  onClick={() => {
                    setOrderMode('PICKUP');
                    setLocationModalOpen(true);
                  }}
                >
                  <Store size={14} /> Pick-Up
                </button>
              </div>
            </div>

            {/* Center: Cheezious Rounded Gray Search Input */}
            <div className="flex-grow-1 order-3 order-lg-2" style={{ maxWidth: 420 }}>
              <div className="cz-search-wrap">
                <Search size={17} className="text-muted flex-shrink-0" />
                <input
                  type="text"
                  className="cz-search-input"
                  placeholder="Find in ServeStack"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-muted"
                    onClick={() => onSearchChange('')}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Address Selector Box + Yellow CART (w/ orange badge) + Yellow LOGIN */}
            <div className="d-flex align-items-center gap-2 order-2 order-lg-3">
              <button
                type="button"
                className="cz-address-box d-none d-xl-inline-flex"
                onClick={() => setLocationModalOpen(true)}
              >
                <MapPin size={16} className="text-danger flex-shrink-0" />
                <span className="text-truncate fw-medium">
                  {orderMode === 'DELIVERY'
                    ? selectedBranch.name
                    : `Pickup: ${selectedBranch.name}`}
                </span>
                <ChevronRight size={15} className="text-muted flex-shrink-0" />
              </button>

              <button
                type="button"
                className="cz-btn-yellow position-relative"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingCart size={16} />
                <span className="d-none d-sm-inline">CART</span>
                <span className="cz-cart-badge">{cartCount}</span>
              </button>

              {user ? (
                <button
                  type="button"
                  className="cz-btn-yellow"
                  onClick={logout}
                  title="Click to sign out"
                >
                  <UserIcon size={16} />
                  <span className="d-none d-sm-inline">{user.name.split(' ')[0]}</span>
                  <span className="badge bg-dark text-warning">{user.role}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="cz-btn-yellow"
                  onClick={() => setAuthModalOpen(true)}
                >
                  <UserIcon size={16} />
                  <span className="d-none d-sm-inline">LOGIN</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Delivery | Pick-Up Toggle */}
          <div className="d-flex d-md-none mt-2">
            <div className="cz-mode-toggle w-100">
              <button
                type="button"
                className={`cz-mode-btn flex-grow-1 justify-content-center ${orderMode === 'DELIVERY' ? 'active' : ''}`}
                onClick={() => {
                  setOrderMode('DELIVERY');
                  setLocationModalOpen(true);
                }}
              >
                <Truck size={14} /> Delivery
              </button>
              <button
                type="button"
                className={`cz-mode-btn flex-grow-1 justify-content-center ${orderMode === 'PICKUP' ? 'active' : ''}`}
                onClick={() => {
                  setOrderMode('PICKUP');
                  setLocationModalOpen(true);
                }}
              >
                <Store size={14} /> Pick-Up
              </button>
            </div>
          </div>
        </div>

        {/* Customer-Only Sub-Navigation Bar (Role-Based Separation) */}
        <div className="cz-subnav px-3 px-xl-4 py-1 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <nav className="d-flex align-items-center gap-1 overflow-auto">
            <Link className={location.pathname === '/' ? 'active' : ''} to="/">
              Explore Menu
            </Link>
            <Link className={location.pathname === '/track' ? 'active' : ''} to="/track">
              Track &amp; Re-Order
            </Link>
            {user && user.role !== 'CUSTOMER' && (
              <Link
                to={getHomeRouteForRole(user.role)}
                className="fw-bold text-white px-2 rounded-2"
                style={{ background: '#111827' }}
              >
                Open {user.role === 'ADMIN' ? 'Manager' : user.role === 'STAFF' ? 'Kitchen' : 'Rider'} Portal →
              </Link>
            )}
          </nav>
          <div className="d-flex align-items-center gap-3">
            {!user && (
              <div className="d-none d-sm-flex align-items-center gap-2 small">
                <Link to="/login?portal=manager" className="text-decoration-none fw-semibold text-dark d-inline-flex align-items-center gap-1">
                  <ShieldCheck size={14} className="text-dark" /> Manager Login
                </Link>
                <span className="text-muted">·</span>
                <Link to="/login?portal=kitchen" className="text-decoration-none fw-semibold text-dark d-inline-flex align-items-center gap-1">
                  <ChefHat size={14} className="text-danger" /> Kitchen Login
                </Link>
                <span className="text-muted">·</span>
                <Link to="/login?portal=rider" className="text-decoration-none fw-semibold text-dark d-inline-flex align-items-center gap-1">
                  <Bike size={14} className="text-success" /> Rider Login
                </Link>
              </div>
            )}
            <span className="d-none d-lg-inline small fw-semibold" style={{ color: apiConnected ? '#15803d' : '#ea580c' }}>
              {apiConnected ? '● Live NestJS API Connected' : '● Interactive Preview Mode'}
            </span>
          </div>
        </div>
      </header>

      {/* Cheezious-style Left Slide-Over Navigation Drawer (Customer-Scoped) */}
      {drawerOpen && (
        <div className="cz-nav-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="cz-nav-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-bottom d-flex justify-content-between align-items-start">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: 52, height: 52, background: '#fbd116' }}
                >
                  <UserIcon size={26} />
                </div>
                <div>
                  <div className="small text-muted">
                    {user ? `Signed in (${user.role})` : 'Customer Portal'}
                  </div>
                  <div className="fw-bold fs-6">
                    {user ? user.name : 'Welcome to ServeStack'}
                  </div>
                </div>
              </div>
              <button
                className="btn btn-sm btn-light rounded-circle p-1"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-3 border-bottom">
              {user ? (
                <button
                  className="btn btn-outline-danger w-100 fw-bold btn-sm"
                  onClick={() => {
                    logout();
                    setDrawerOpen(false);
                  }}
                >
                  SIGN OUT
                </button>
              ) : (
                <Link
                  to="/login?portal=customer"
                  className="btn btn-outline-dark w-100 fw-bold btn-sm"
                  onClick={() => setDrawerOpen(false)}
                >
                  CUSTOMER LOGIN / REGISTER
                </Link>
              )}
            </div>

            <div className="p-3 flex-grow-1 d-flex flex-column gap-1">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <UtensilsCrossed size={18} className="text-danger" /> Explore Menu
              </Link>
              <Link
                to="/track"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <Truck size={18} className="text-danger" /> Order Tracking &amp; Re-order
              </Link>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setOrderMode('PICKUP');
                  setLocationModalOpen(true);
                }}
                className="btn text-start d-flex align-items-center gap-3 p-2 rounded-3 text-dark fw-semibold"
              >
                <MapPin size={18} className="text-danger" /> Branch Locator
              </button>

              <hr className="my-2" />
              <div className="small text-muted fw-bold px-2 mb-1">RESTRICTED PORTALS</div>
              <Link
                to="/login?portal=manager"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <Lock size={16} className="text-dark" /> Manager Portal Login
              </Link>
              <Link
                to="/login?portal=kitchen"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <ChefHat size={16} className="text-danger" /> Kitchen Portal Login
              </Link>
              <Link
                to="/login?portal=rider"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <Bike size={16} className="text-success" /> Rider Delivery Portal Login
              </Link>
            </div>

            {/* Bottom full-width yellow Hotline CTA matching Cheezious */}
            <a
              href="tel:+923001234567"
              className="p-3 text-decoration-none fw-bold d-flex align-items-center justify-content-center gap-2"
              style={{ background: '#fbd116', color: '#111827' }}
            >
              <Phone size={18} /> ServeStack Hotline • 111-44-66-99
            </a>
          </div>
        </div>
      )}
    </>
  );
};
