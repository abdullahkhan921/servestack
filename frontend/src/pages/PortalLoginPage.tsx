import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  ChefHat,
  Lock,
  Mail,
  Phone,
  Pizza,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import { useApp, getHomeRouteForRole } from '../context/AppContext';
import { UserRole } from '../types';

type PortalTab = 'customer' | 'manager' | 'kitchen' | 'rider';

const PORTAL_META: Record<
  PortalTab,
  {
    title: string;
    subtitle: string;
    badge: string;
    accent: string;
    allowedRoles: UserRole[];
  }
> = {
  customer: {
    title: 'Customer Portal',
    subtitle: 'Browse the ServeStack menu, authorize payment, track orders & submit BERT-rated reviews',
    badge: 'CUSTOMER',
    accent: '#f15b25',
    allowedRoles: ['CUSTOMER'],
  },
  manager: {
    title: 'Manager Portal',
    subtitle: 'Strictly for Restaurant Manager (ADMIN) — Revenue & Order Figures, Menu Editing, Inventory & CRUD',
    badge: 'MANAGER ONLY',
    accent: '#111827',
    allowedRoles: ['ADMIN'],
  },
  kitchen: {
    title: 'Kitchen Portal',
    subtitle: 'Strictly for Kitchen Staff (STAFF) — Accept/Reject Authorized Orders, Preparation & Rider Dispatch',
    badge: 'KITCHEN ONLY',
    accent: '#c2410c',
    allowedRoles: ['STAFF'],
  },
  rider: {
    title: 'Rider Delivery Portal',
    subtitle: 'Strictly for Delivery Riders (RIDER) — Assigned Deliveries, Google Maps Navigation & Live GPS',
    badge: 'RIDER ONLY',
    accent: '#059669',
    allowedRoles: ['RIDER'],
  },
};

export const PortalLoginPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, registerCustomer, apiConnected } = useApp();

  const initialTab = (searchParams.get('portal') as PortalTab) || 'customer';
  const [portal, setPortal] = useState<PortalTab>(
    ['customer', 'manager', 'kitchen', 'rider'].includes(initialTab) ? initialTab : 'customer',
  );
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const p = searchParams.get('portal') as PortalTab | null;
    if (p && ['customer', 'manager', 'kitchen', 'rider'].includes(p)) {
      setPortal(p);
      setIsRegister(false);
      setEmail('');
      setPassword('');
      setError('');
    }
  }, [searchParams]);

  const switchPortal = (next: PortalTab) => {
    setPortal(next);
    setIsRegister(false);
    setEmail('');
    setPassword('');
    setError('');
    setSearchParams({ portal: next });
  };

  const meta = PORTAL_META[portal];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (portal === 'customer' && isRegister) {
        const res = await registerCustomer({ name, email, password, phone });
        if (!res.ok) {
          setError(res.message);
        } else {
          navigate('/');
        }
        return;
      }

      const res = await login(email, password, meta.allowedRoles);
      if (!res.ok) {
        setError(res.message);
      } else {
        const redirectParam = searchParams.get('redirect');
        const target =
          redirectParam && res.user && meta.allowedRoles.includes(res.user.role)
            ? redirectParam
            : getHomeRouteForRole(res.user?.role || 'CUSTOMER');
        navigate(target, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column justify-content-center align-items-center p-3 p-md-4"
      style={{
        background: 'linear-gradient(135deg, #111827 0%, #1f2937 55%, #0f172a 100%)',
      }}
    >
      <div className="w-100" style={{ maxWidth: 580 }}>
        {/* Brand Top Bar */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2 text-white fw-bold fs-5">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{ width: 40, height: 40, background: '#fbd116', color: '#111827' }}
            >
              <Pizza size={22} strokeWidth={2.5} />
            </span>
            <span>ServeStack</span>
          </Link>
          {apiConnected && (
            <span
              className="badge rounded-pill px-3 py-2"
              style={{
                background: 'rgba(34,197,94,0.18)',
                color: '#4ade80',
              }}
            >
              ● Secure Portal Connected
            </span>
          )}
        </div>

        {/* Main Card */}
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
          {/* 4 Isolated Portal Selector Tabs */}
          <div className="row g-0 border-bottom bg-light text-center">
            <div className="col-3">
              <button
                type="button"
                onClick={() => switchPortal('customer')}
                className={`btn w-100 rounded-0 py-3 px-1 fw-bold small d-flex flex-column align-items-center gap-1 border-0 ${
                  portal === 'customer' ? 'bg-white text-dark border-bottom border-3 border-warning' : 'text-muted'
                }`}
              >
                <ShoppingBag size={18} color={portal === 'customer' ? '#f15b25' : '#64748b'} />
                <span className="text-nowrap" style={{ fontSize: '0.78rem' }}>Customer</span>
              </button>
            </div>
            <div className="col-3">
              <button
                type="button"
                onClick={() => switchPortal('manager')}
                className={`btn w-100 rounded-0 py-3 px-1 fw-bold small d-flex flex-column align-items-center gap-1 border-0 ${
                  portal === 'manager' ? 'bg-white text-dark border-bottom border-3 border-dark' : 'text-muted'
                }`}
              >
                <ShieldCheck size={18} color={portal === 'manager' ? '#111827' : '#64748b'} />
                <span className="text-nowrap" style={{ fontSize: '0.78rem' }}>Manager</span>
              </button>
            </div>
            <div className="col-3">
              <button
                type="button"
                onClick={() => switchPortal('kitchen')}
                className={`btn w-100 rounded-0 py-3 px-1 fw-bold small d-flex flex-column align-items-center gap-1 border-0 ${
                  portal === 'kitchen' ? 'bg-white text-dark border-bottom border-3 border-danger' : 'text-muted'
                }`}
              >
                <ChefHat size={18} color={portal === 'kitchen' ? '#c2410c' : '#64748b'} />
                <span className="text-nowrap" style={{ fontSize: '0.78rem' }}>Kitchen</span>
              </button>
            </div>
            <div className="col-3">
              <button
                type="button"
                onClick={() => switchPortal('rider')}
                className={`btn w-100 rounded-0 py-3 px-1 fw-bold small d-flex flex-column align-items-center gap-1 border-0 ${
                  portal === 'rider' ? 'bg-white text-dark border-bottom border-3 border-success' : 'text-muted'
                }`}
              >
                <Bike size={18} color={portal === 'rider' ? '#059669' : '#64748b'} />
                <span className="text-nowrap" style={{ fontSize: '0.78rem' }}>Rider</span>
              </button>
            </div>
          </div>

          {/* Portal Banner */}
          <div className="p-4 text-white" style={{ background: meta.accent }}>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h4 className="fw-bold mb-0">{meta.title}</h4>
              <span className="badge bg-white text-dark">{meta.badge}</span>
            </div>
            <p className="small mb-0 opacity-75">{meta.subtitle}</p>
          </div>

          <div className="p-4 bg-white">
            {user && (
              <div className="alert alert-info py-2 px-3 small d-flex justify-content-between align-items-center mb-3">
                <span>
                  Signed in as <strong>{user.name}</strong> ({user.role})
                </span>
                <Link to={getHomeRouteForRole(user.role)} className="fw-bold text-decoration-none">
                  Open Portal →
                </Link>
              </div>
            )}

            {portal === 'customer' && (
              <div className="btn-group btn-group-sm w-100 mb-3">
                <button
                  type="button"
                  className={`btn fw-bold ${!isRegister ? 'btn-dark text-warning' : 'btn-outline-dark'}`}
                  onClick={() => {
                    setIsRegister(false);
                    setError('');
                  }}
                >
                  Customer Sign In
                </button>
                <button
                  type="button"
                  className={`btn fw-bold ${isRegister ? 'btn-dark text-warning' : 'btn-outline-dark'}`}
                  onClick={() => {
                    setIsRegister(true);
                    setEmail('');
                    setPassword('');
                    setError('');
                  }}
                >
                  <UserPlus size={14} className="me-1" /> Create Customer Account
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              {portal === 'customer' && isRegister && (
                <>
                  <div>
                    <label className="form-label small fw-bold mb-1">Full Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light"><UserIcon size={16} /></span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Ayesha Khan"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label small fw-bold mb-1">Mobile Number</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light"><Phone size={16} /></span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="+92-300-1234567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="form-label small fw-bold mb-1">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><Mail size={16} /></span>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="name@servestack.pk"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-bold mb-1">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><Lock size={16} /></span>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && <div className="alert alert-danger py-2 px-3 small mb-0 fw-semibold">{error}</div>}

              <button
                type="submit"
                disabled={submitting}
                className="btn w-100 py-2 fw-bold text-white"
                style={{ background: meta.accent, borderRadius: 10 }}
              >
                {submitting
                  ? 'Authenticating...'
                  : portal === 'customer' && isRegister
                  ? 'Register & Enter Customer Portal'
                  : `Sign In to ${meta.title}`}
              </button>
            </form>

            <div className="text-center mt-3">
              <Link to="/" className="small text-muted text-decoration-none d-inline-flex align-items-center gap-1">
                <ArrowLeft size={14} /> Browse Customer Storefront as Guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
