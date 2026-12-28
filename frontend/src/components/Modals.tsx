import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bike,
  ChefHat,
  ChevronRight,
  Crosshair,
  MapPin,
  Pizza,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import { useApp, getHomeRouteForRole } from '../context/AppContext';
import { CHEEZIOUS_BRANCHES } from '../data/demoData';
import { UserRole } from '../types';

export const LocationModal: React.FC = () => {
  const {
    locationModalOpen,
    setLocationModalOpen,
    orderMode,
    setOrderMode,
    selectedBranch,
    setSelectedBranch,
    showToast,
  } = useApp();

  const [branchQuery, setBranchQuery] = useState('');
  const [streetAddress, setStreetAddress] = useState(
    '89, Street 74A, Satellite Town, Rawalpindi',
  );
  const [locating, setLocating] = useState(false);

  if (!locationModalOpen) return null;

  const filteredBranches = CHEEZIOUS_BRANCHES.filter(
    (b) =>
      b.name.toLowerCase().includes(branchQuery.toLowerCase()) ||
      b.address.toLowerCase().includes(branchQuery.toLowerCase()),
  );

  const handleUseCurrentLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setStreetAddress(
            `GPS Pin (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) — Rawalpindi / Islamabad`,
          );
          setLocating(false);
          showToast('Location detected! Click SELECT to confirm delivery address.', 'info');
        },
        () => {
          setLocating(false);
          showToast('Using Satellite Town, Rawalpindi location.', 'info');
        },
        { timeout: 4000 },
      );
    } else {
      setLocating(false);
    }
  };

  return (
    <div
      className="modal d-block"
      role="dialog"
      aria-modal="true"
      style={{ background: 'rgba(0,0,0,0.55)', zIndex: 1090 }}
      onClick={() => setLocationModalOpen(false)}
    >
      <div
        className={`modal-dialog modal-dialog-centered ${
          orderMode === 'PICKUP' ? 'modal-xl' : 'modal-lg'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content rounded-4 overflow-hidden border-0 shadow-lg">
          {/* Header with Cheezious-style orange/yellow close button */}
          <div className="p-3 px-4 border-bottom d-flex justify-content-between align-items-center bg-white">
            <div className="d-flex align-items-center gap-3">
              <h5 className="mb-0 fw-bold">
                {orderMode === 'DELIVERY' ? 'Enter Address' : 'Select a Pick-Up Branch'}
              </h5>
              <div className="cz-mode-toggle">
                <button
                  type="button"
                  className={`cz-mode-btn ${orderMode === 'DELIVERY' ? 'active' : ''}`}
                  onClick={() => setOrderMode('DELIVERY')}
                >
                  Delivery
                </button>
                <button
                  type="button"
                  className={`cz-mode-btn ${orderMode === 'PICKUP' ? 'active' : ''}`}
                  onClick={() => setOrderMode('PICKUP')}
                >
                  Pick-Up
                </button>
              </div>
            </div>
            <button
              className="btn btn-sm p-1 d-inline-flex align-items-center justify-content-center"
              style={{
                background: orderMode === 'PICKUP' ? '#fbd116' : '#fff0eb',
                color: orderMode === 'PICKUP' ? '#111827' : '#f15b25',
                borderRadius: 8,
                width: 32,
                height: 32,
              }}
              onClick={() => setLocationModalOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {orderMode === 'DELIVERY' ? (
            /* Exact Cheezious Delivery Address Modal */
            <div className="p-4">
              <p className="small text-muted mb-3">
                Please allow location for free delivery and good food experience.
              </p>

              <div className="d-flex flex-wrap gap-2 mb-3">
                <button
                  type="button"
                  className="cz-btn-yellow flex-grow-1"
                  disabled={locating}
                  onClick={handleUseCurrentLocation}
                >
                  <Crosshair size={16} />
                  {locating ? 'FINDING YOUR LOCATION...' : 'USE CURRENT LOCATION'}
                </button>
                <button
                  type="button"
                  className="btn fw-bold flex-grow-1"
                  style={{
                    border: '1.5px solid #f15b25',
                    color: '#f15b25',
                    borderRadius: 8,
                    fontSize: '0.82rem',
                  }}
                  onClick={() =>
                    showToast('Pin updated on ServeStack Delivery Map!', 'info')
                  }
                >
                  <MapPin size={15} className="me-1" /> CHOOSE LOCATION ON MAP
                </button>
              </div>

              <div className="rounded-3 overflow-hidden border mb-3">
                <iframe
                  title="ServeStack Delivery Location Map"
                  src={`https://maps.google.com/maps?q=${selectedBranch.lat},${selectedBranch.lng}&z=15&output=embed`}
                  width="100%"
                  height="240"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                />
              </div>

              <div className="mb-3">
                <label className="small fw-semibold text-muted mb-1">
                  Confirmed Delivery Street Address
                </label>
                <input
                  className="form-control"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="cz-btn-yellow w-100 py-2 fs-6"
                onClick={() => {
                  setLocationModalOpen(false);
                  showToast(`Delivery address selected: ${streetAddress}`, 'info');
                }}
              >
                SELECT
              </button>
            </div>
          ) : (
            /* Exact Cheezious 2-Column Pick-Up Branch Modal */
            <div className="row g-0">
              <div className="col-lg-5 p-3 border-end" style={{ maxHeight: 500, overflowY: 'auto', overflowX: 'hidden' }}>
                <div className="cz-search-wrap mb-3">
                  <Search size={16} className="text-muted" />
                  <input
                    className="cz-search-input"
                    placeholder="Search by Branch"
                    value={branchQuery}
                    onChange={(e) => setBranchQuery(e.target.value)}
                  />
                </div>
                <div className="fw-bold small text-muted mb-2 px-1">
                  All Branches ({filteredBranches.length})
                </div>
                <div className="d-flex flex-column gap-2">
                  {filteredBranches.map((branch) => {
                    const isSelected = selectedBranch.name === branch.name;
                    return (
                      <button
                        key={branch.name}
                        type="button"
                        onClick={() => {
                          setSelectedBranch(branch);
                          setLocationModalOpen(false);
                          showToast(`Pick-Up branch selected: ${branch.name}`, 'info');
                        }}
                        className="text-start p-3 rounded-3 border d-flex align-items-center gap-3 w-100"
                        style={{
                          background: isSelected ? '#fffbeb' : '#ffffff',
                          borderColor: isSelected ? '#fde047' : '#eeeeee',
                          minWidth: 0,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          className="rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center"
                          style={{ width: 42, height: 42, background: '#fbd116' }}
                        >
                          <Store size={20} color="#111827" />
                        </div>
                        <div className="flex-grow-1 min-w-0">
                          <div className="fw-bold text-dark">{branch.name}</div>
                          <div className="small text-muted text-truncate">{branch.address}</div>
                          <div className="small mt-1 d-flex flex-wrap align-items-center gap-2">
                            <span className="text-muted">{branch.hours}</span>
                            <span className="fw-bold" style={{ color: '#15803d' }}>
                              ● Open Now
                            </span>
                          </div>
                          <div className="small text-muted">{branch.distance}</div>
                        </div>
                        <ChevronRight size={18} style={{ color: '#f15b25' }} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="col-lg-7">
                <iframe
                  title="ServeStack Pick-Up Branches Map"
                  src={`https://maps.google.com/maps?q=${selectedBranch.lat},${selectedBranch.lng}&z=14&output=embed`}
                  width="100%"
                  height="100%"
                  style={{ minHeight: 420, border: 0, display: 'block' }}
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, showToast } = useApp();
  const navigate = useNavigate();
  const [portal, setPortal] = useState<'customer' | 'manager' | 'kitchen' | 'rider'>('customer');
  const [email, setEmail] = useState('customer@servestack.pk');
  const [password, setPassword] = useState('Customer123!');
  const [err, setErr] = useState('');

  if (!authModalOpen) return null;

  const portalRoles: Record<'customer' | 'manager' | 'kitchen' | 'rider', UserRole[]> = {
    customer: ['CUSTOMER'],
    manager: ['ADMIN'],
    kitchen: ['STAFF'],
    rider: ['RIDER'],
  };

  const switchPortal = (p: 'customer' | 'manager' | 'kitchen' | 'rider') => {
    setPortal(p);
    setErr('');
    if (p === 'customer') {
      setEmail('customer@servestack.pk');
      setPassword('Customer123!');
    } else if (p === 'manager') {
      setEmail('admin@servestack.pk');
      setPassword('Admin123!');
    } else if (p === 'kitchen') {
      setEmail('staff@servestack.pk');
      setPassword('Staff123!');
    } else {
      setEmail('rider@servestack.pk');
      setPassword('Rider123!');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await login(email, password, portalRoles[portal]);
    if (!res.ok) {
      setErr(res.message);
    } else if (res.user) {
      navigate(getHomeRouteForRole(res.user.role));
    }
  };

  return (
    <div
      className="modal d-block"
      style={{ background: 'rgba(0,0,0,0.55)', zIndex: 1095 }}
      onClick={() => setAuthModalOpen(false)}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content rounded-4 overflow-hidden border-0 shadow-lg p-4 position-relative">
          <button
            className="btn btn-sm position-absolute top-0 end-0 m-3 p-1"
            style={{ color: '#ef4444' }}
            onClick={() => setAuthModalOpen(false)}
          >
            <X size={20} />
          </button>

          <div className="text-center mb-3">
            <div
              className="mx-auto mb-2 rounded-3 d-flex align-items-center justify-content-center"
              style={{ width: 52, height: 52, background: '#fbd116', boxShadow: '0 3px 0 #f15b25' }}
            >
              <Pizza size={26} />
            </div>
            <h5 className="fw-bold mb-1">ServeStack Portal Sign-In</h5>
            <div className="small text-muted">
              Select your dedicated portal — access is strictly isolated per role
            </div>
          </div>

          <div className="btn-group btn-group-sm w-100 mb-3">
            <button
              type="button"
              className={`btn fw-bold px-1 d-inline-flex align-items-center justify-content-center gap-1 ${
                portal === 'customer' ? 'btn-warning text-dark' : 'btn-outline-dark'
              }`}
              onClick={() => switchPortal('customer')}
            >
              <ShoppingBag size={13} /> Customer
            </button>
            <button
              type="button"
              className={`btn fw-bold px-1 d-inline-flex align-items-center justify-content-center gap-1 ${
                portal === 'manager' ? 'btn-dark text-warning' : 'btn-outline-dark'
              }`}
              onClick={() => switchPortal('manager')}
            >
              <ShieldCheck size={13} /> Manager
            </button>
            <button
              type="button"
              className={`btn fw-bold px-1 d-inline-flex align-items-center justify-content-center gap-1 ${
                portal === 'kitchen' ? 'btn-danger text-white' : 'btn-outline-dark'
              }`}
              onClick={() => switchPortal('kitchen')}
            >
              <ChefHat size={13} /> Kitchen
            </button>
            <button
              type="button"
              className={`btn fw-bold px-1 d-inline-flex align-items-center justify-content-center gap-1 ${
                portal === 'rider' ? 'btn-success text-white' : 'btn-outline-dark'
              }`}
              onClick={() => switchPortal('rider')}
            >
              <Bike size={13} /> Rider
            </button>
          </div>

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-2">
            <input
              type="email"
              className="form-control"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              className="form-control"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}
            <button type="submit" className="cz-btn-yellow w-100 py-2 mt-1">
              SIGN IN TO {portal.toUpperCase()} PORTAL
            </button>
            {portal === 'customer' && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm mt-1"
                onClick={() => {
                  setAuthModalOpen(false);
                  navigate('/login?portal=customer');
                }}
              >
                New Customer? Create Account
              </button>
            )}
            <button
              type="button"
              className="btn btn-link btn-sm text-muted text-decoration-none"
              onClick={() => {
                setAuthModalOpen(false);
                showToast('Continuing as Guest on Customer Storefront.', 'info');
              }}
            >
              Continue as Guest
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
