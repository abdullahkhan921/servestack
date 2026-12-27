import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CustomerLayout, ManagerLayout, RiderLayout } from './components/PortalLayouts';
import { HomePage } from './pages/HomePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PosKitchenPage } from './pages/PosKitchenPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { RiderPortalPage } from './pages/RiderPortalPage';
import { PortalLoginPage } from './pages/PortalLoginPage';

const AppShell: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { toast, dismissToast } = useApp();

  return (
    <>
      <Routes>
        {/* Dedicated Multi-Portal Login & Customer Registration */}
        <Route path="/login" element={<PortalLoginPage />} />

        {/* Customer Portal (Public Storefront & Order Tracking) */}
        <Route
          path="/"
          element={
            <CustomerLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
              <HomePage searchQuery={searchQuery} />
            </CustomerLayout>
          }
        />
        <Route
          path="/track"
          element={
            <CustomerLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
              <TrackOrderPage />
            </CustomerLayout>
          }
        />

        {/* Manager Portal (Strictly Restricted to ADMIN Role) */}
        <Route
          path="/manager"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']} portalName="Manager Portal" portalKey="manager">
              <ManagerLayout>
                <AdminDashboardPage />
              </ManagerLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/admin" element={<Navigate to="/manager" replace />} />

        {/* POS & Kitchen Portal (Strictly Restricted to ADMIN & STAFF Roles) */}
        <Route
          path="/pos"
          element={
            <ProtectedRoute
              allowedRoles={['ADMIN', 'STAFF']}
              portalName="Manager / Staff POS Portal"
              portalKey="manager"
            >
              <ManagerLayout>
                <PosKitchenPage />
              </ManagerLayout>
            </ProtectedRoute>
          }
        />

        {/* Rider Delivery Portal (Strictly Restricted to RIDER Role) */}
        <Route
          path="/rider"
          element={
            <ProtectedRoute allowedRoles={['RIDER']} portalName="Rider Delivery Portal" portalKey="rider">
              <RiderLayout>
                <RiderPortalPage />
              </RiderLayout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Top-Center Notification Toasts */}
      {toast && (
        <div className="cz-toast-container" key={toast.id}>
          {toast.type === 'alert' ? (
            <div className="cz-toast-alert">
              <div className="d-flex align-items-center gap-2">
                <AlertCircle size={18} />
                <span>{toast.message}</span>
              </div>
              <button
                className="btn btn-sm text-white p-0"
                onClick={dismissToast}
                aria-label="Close notification"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="cz-toast-info">
              <div className="p-3 d-flex align-items-center justify-content-between gap-2 small fw-semibold">
                <span>{toast.message}</span>
                <button
                  className="btn btn-sm text-muted p-0"
                  onClick={dismissToast}
                  aria-label="Close notification"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="cz-toast-progress" />
            </div>
          )}
        </div>
      )}
    </>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <AppProvider>
      <AppShell />
    </AppProvider>
  </BrowserRouter>
);

export default App;
