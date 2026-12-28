import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { useApp, getHomeRouteForRole } from '../context/AppContext';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  portalName: string;
  portalKey: 'customer' | 'manager' | 'kitchen' | 'rider';
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  portalName,
  portalKey,
  children,
}) => {
  const { user, logout } = useApp();
  const location = useLocation();

  if (!user) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: '#f8fafc' }}>
        <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 text-center" style={{ maxWidth: 480, width: '100%' }}>
          <div
            className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 64, height: 64, background: '#fef3c7', color: '#b45309' }}
          >
            <Lock size={30} />
          </div>
          <span className="badge bg-dark text-warning mb-2 mx-auto px-3 py-2">
            ROLE-BASED ACCESS CONTROL (RBAC)
          </span>
          <h4 className="fw-bold mb-2">{portalName} Sign-In Required</h4>
          <p className="text-muted small mb-4">
            You must sign in with an authorized <strong>{allowedRoles.join(' / ')}</strong> account to access{' '}
            <code>{location.pathname}</code>.
          </p>
          <div className="d-grid gap-2">
            <Link
              to={`/login?portal=${portalKey}&redirect=${encodeURIComponent(location.pathname)}`}
              className="btn btn-dark text-warning fw-bold py-2 d-flex align-items-center justify-content-center gap-2"
            >
              Sign In to {portalName} <ArrowRight size={16} />
            </Link>
            <Link to="/" className="btn btn-outline-secondary btn-sm">
              Return to Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const homeRoute = getHomeRouteForRole(user.role);
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-4" style={{ background: '#fef2f2' }}>
        <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 text-center" style={{ maxWidth: 520, width: '100%' }}>
          <div
            className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 66, height: 66, background: '#fee2e2', color: '#dc2626' }}
          >
            <ShieldAlert size={34} />
          </div>
          <span className="badge bg-danger mb-2 mx-auto px-3 py-2">403 — ACCESS RESTRICTED</span>
          <h4 className="fw-bold mb-2">Unauthorized Portal Access</h4>
          <p className="text-muted small mb-4">
            You are currently signed in as <strong>{user.name}</strong>{' '}
            (<span className="badge bg-secondary">{user.role}</span>). The{' '}
            <strong>{portalName}</strong> is restricted exclusively to{' '}
            <strong>{allowedRoles.join(' / ')}</strong> accounts.
          </p>
          <div className="d-grid gap-2">
            <Link
              to={homeRoute}
              className="btn btn-dark text-warning fw-bold py-2 d-flex align-items-center justify-content-center gap-2"
            >
              Go to My Assigned Portal <ArrowRight size={16} />
            </Link>
            <Link
              to={`/login?portal=${portalKey}`}
              onClick={() => logout()}
              className="btn btn-outline-danger fw-semibold py-2 d-flex align-items-center justify-content-center gap-2"
            >
              <LogOut size={16} /> Sign Out &amp; Login to {portalName}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
