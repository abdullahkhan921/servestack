import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CustomerLayout, KitchenLayout, ManagerLayout, RiderLayout } from './components/PortalLayouts';
import { HomePage } from './pages/HomePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { KitchenPortalPage } from './pages/KitchenPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { RiderPortalPage } from './pages/RiderPortalPage';
import { PortalLoginPage } from './pages/PortalLoginPage';

const AppShell: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { toast, dismissToast } = useApp();

  return (
    <>
      <Routes>
        {/* Dedicated 4-Portal Login & Customer Registration */}
        <Route path="/login" element={<PortalLoginPage />} />

        {/* 1. Customer Portal (Public Storefront Menu, Checkout & Live Order Tracking) */}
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

        {/* 2. Manager Portal (STRICTLY ADMIN ONLY — Revenue Figures, Menu Edit, Inventory & CRUD) */}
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

        {/* 3. Kitchen Portal (STRICTLY STAFF ONLY — Accept/Reject Authorized Orders & Prep Board; NO Manager Access!) */}
        <Route
          path="/kitchen"
          element={
            <ProtectedRoute allowedRoles={['STAFF']} portalName="Kitchen Portal" portalKey="kitchen">
              <KitchenLayout>
                <KitchenPortalPage />
              </KitchenLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/pos" element={<Navigate to="/kitchen" replace />} />

        {/* 4. Rider Delivery Portal (STRICTLY RIDER ONLY) */}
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
