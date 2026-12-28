import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bike,
  ChefHat,
  LogOut,
  Pizza,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Navbar } from './Navbar';
import { CartDrawer } from './CartDrawer';
import { AuthModal, LocationModal } from './Modals';
import { ChatbotWidget } from './ChatbotWidget';

interface CustomerLayoutProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: React.ReactNode;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
  searchQuery,
  onSearchChange,
  children,
}) => (
  <div className="min-vh-100 d-flex flex-column">
    <Navbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
    <div className="flex-grow-1">{children}</div>
    <CartDrawer />
    <LocationModal />
    <AuthModal />
    <ChatbotWidget />
  </div>
);

export const ManagerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, apiConnected } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login?portal=manager');
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: '#f8fafc' }}>
      <header
        className="sticky-top shadow-sm"
        style={{ background: '#111827', borderBottom: '3px solid #fbd116', zIndex: 1030 }}
      >
        <div className="container-fluid px-3 px-xl-4 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <Link
              to="/manager"
              className="text-decoration-none d-flex align-items-center gap-2 text-white fw-bold fs-5"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 38, height: 38, background: '#fbd116', color: '#111827' }}
              >
                <Pizza size={22} strokeWidth={2.5} />
              </span>
              <span>ServeStack</span>
            </Link>
            <span
              className="badge d-inline-flex align-items-center gap-1 px-2 py-2"
              style={{
                background: '#fbd116',
                color: '#111827',
                fontSize: '0.75rem',
                letterSpacing: '0.04em',
              }}
            >
              <ShieldCheck size={14} />
              MANAGER PORTAL
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span
              className="badge rounded-pill px-2 py-1 d-none d-lg-inline-block"
              style={{
                background: apiConnected ? 'rgba(34,197,94,0.18)' : 'rgba(249,115,22,0.2)',
                color: apiConnected ? '#4ade80' : '#fb923c',
                fontSize: '0.72rem',
              }}
            >
              {apiConnected ? '● Live API Connected' : '● Preview Mode'}
            </span>
            <span className="text-light small d-none d-md-inline-flex align-items-center gap-1">
              <UserIcon size={14} className="text-warning" />
              <strong>{user?.name}</strong>
              <span className="badge bg-secondary ms-1">MANAGER</span>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger fw-bold d-inline-flex align-items-center gap-1"
              onClick={handleLogout}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow-1">{children}</main>
    </div>
  );
};

export const KitchenLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, apiConnected } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login?portal=kitchen');
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: '#fff7ed' }}>
      <header
        className="sticky-top shadow-sm"
        style={{ background: '#7c2d12', borderBottom: '3px solid #fb923c', zIndex: 1030 }}
      >
        <div className="container-fluid px-3 px-xl-4 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <Link
              to="/kitchen"
              className="text-decoration-none d-flex align-items-center gap-2 text-white fw-bold fs-5"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 38, height: 38, background: '#fb923c', color: '#431407' }}
              >
                <ChefHat size={22} strokeWidth={2.5} />
              </span>
              <span>ServeStack</span>
            </Link>
            <span
              className="badge d-inline-flex align-items-center gap-1 px-2 py-2"
              style={{
                background: '#f97316',
                color: '#ffffff',
                fontSize: '0.75rem',
                letterSpacing: '0.04em',
              }}
            >
              KITCHEN OPERATIONS PORTAL
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span
              className="badge rounded-pill px-2 py-1 d-none d-lg-inline-block"
              style={{
                background: apiConnected ? 'rgba(74,222,128,0.2)' : 'rgba(251,146,60,0.25)',
                color: apiConnected ? '#86efac' : '#fed7aa',
                fontSize: '0.72rem',
              }}
            >
              {apiConnected ? '● Live Kitchen Queue' : '● Preview Mode'}
            </span>
            <span className="text-white small d-none d-md-inline-flex align-items-center gap-1">
              <UserIcon size={14} className="text-warning" />
              <strong>{user?.name}</strong>
              <span className="badge bg-warning text-dark ms-1">KITCHEN STAFF</span>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-warning fw-bold text-dark d-inline-flex align-items-center gap-1"
              onClick={handleLogout}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow-1">{children}</main>
    </div>
  );
};

export const RiderLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, apiConnected } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login?portal=rider');
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: '#f0fdf4' }}>
      <header
        className="sticky-top shadow-sm"
        style={{ background: '#064e3b', borderBottom: '3px solid #34d399', zIndex: 1030 }}
      >
        <div className="container-fluid px-3 px-xl-4 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <Link
              to="/rider"
              className="text-decoration-none d-flex align-items-center gap-2 text-white fw-bold fs-5"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: 38, height: 38, background: '#34d399', color: '#064e3b' }}
              >
                <Bike size={22} strokeWidth={2.5} />
              </span>
              <span>ServeStack</span>
            </Link>
            <span
              className="badge d-inline-flex align-items-center gap-1 px-2 py-2"
              style={{ background: '#10b981', color: '#052e16', fontSize: '0.75rem', letterSpacing: '0.04em' }}
            >
              RIDER DELIVERY PORTAL
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span
              className="badge rounded-pill px-2 py-1 d-none d-md-inline-block"
              style={{
                background: apiConnected ? 'rgba(52,211,153,0.2)' : 'rgba(251,146,60,0.2)',
                color: apiConnected ? '#6ee7b7' : '#fdba74',
                fontSize: '0.72rem',
              }}
            >
              {apiConnected ? '● Live Fleet API' : '● Preview Mode'}
            </span>
            <span className="text-white small d-none d-sm-inline-flex align-items-center gap-1">
              <UserIcon size={14} />
              <strong>{user?.name}</strong>
              <span className="badge bg-light text-dark ms-1">RIDER</span>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-warning fw-bold text-dark d-inline-flex align-items-center gap-1"
              onClick={handleLogout}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-grow-1">{children}</main>
    </div>
  );
};
