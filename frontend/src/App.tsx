import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal, LocationModal } from './components/Modals';
import { ChatbotWidget } from './components/ChatbotWidget';
import { HomePage } from './pages/HomePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PosKitchenPage } from './pages/PosKitchenPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { RiderPortalPage } from './pages/RiderPortalPage';

const AppShell: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { toast, dismissToast } = useApp();

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<HomePage searchQuery={searchQuery} />} />
          <Route path="/track" element={<TrackOrderPage />} />
          <Route path="/pos" element={<PosKitchenPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/rider" element={<RiderPortalPage />} />
        </Routes>
      </div>
      <CartDrawer />
      <LocationModal />
      <AuthModal />
      <ChatbotWidget />

      {/* Exact Cheezious Top-Center Notification Toasts */}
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
    </div>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <AppProvider>
      <AppShell />
      <SpeedInsights />
    </AppProvider>
  </BrowserRouter>
);

export default App;
