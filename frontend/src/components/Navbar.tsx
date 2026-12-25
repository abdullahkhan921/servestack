import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bike,
  ChevronRight,
  LayoutDashboard,
  MapPin,
  Menu,
  Phone,
  Pizza,
  Search,
  ShoppingCart,
  Store,
  Truck,
  User as UserIcon,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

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

        {/* Compact ServeStack Multi-Portal Navigation Bar */}
        <div className="cz-subnav px-3 px-xl-4 py-1 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <nav className="d-flex align-items-center gap-1 overflow-auto">
            <Link className={location.pathname === '/' ? 'active' : ''} to="/">
              Explore Menu
            </Link>
            <Link className={location.pathname === '/track' ? 'active' : ''} to="/track">
              Track Order
            </Link>
            <Link className={location.pathname === '/pos' ? 'active' : ''} to="/pos">
              POS &amp; Kitchen
            </Link>
            <Link className={location.pathname === '/admin' ? 'active' : ''} to="/admin">
              Admin Panel
            </Link>
            <Link className={location.pathname === '/rider' ? 'active' : ''} to="/rider">
              Rider Portal
            </Link>
          </nav>
          <span className="d-none d-md-inline small fw-semibold" style={{ color: apiConnected ? '#15803d' : '#ea580c' }}>
            {apiConnected ? '● Live NestJS API Connected' : '● Interactive Preview Mode'}
          </span>
        </div>
      </header>

      {/* Cheezious-style Left Slide-Over Navigation Drawer */}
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
                    {user ? `Signed in (${user.role})` : 'Login to explore'}
                  </div>
                  <div className="fw-bold fs-6">
                    {user ? user.name : 'World of flavors'}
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
                <button
                  className="btn btn-outline-dark w-100 fw-bold btn-sm"
                  onClick={() => {
                    setDrawerOpen(false);
                    setAuthModalOpen(true);
                  }}
                >
                  LOGIN
                </button>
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
              <Link
                to="/pos"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <Store size={18} className="text-danger" /> POS &amp; Kitchen Display
              </Link>
              <Link
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <LayoutDashboard size={18} className="text-danger" /> Admin Reports &amp; Inventory
              </Link>
              <Link
                to="/rider"
                onClick={() => setDrawerOpen(false)}
                className="d-flex align-items-center gap-3 p-2 rounded-3 text-decoration-none text-dark fw-semibold"
              >
                <Bike size={18} className="text-danger" /> Rider Delivery Portal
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
