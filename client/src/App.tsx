// client/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from './store/authStore';
import type { AuthUser } from './api/auth';
import api from './api/axios';

// Layouts & Pages
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';

// Temporary placeholders for upcoming pages
const Dashboard = () => <div className="text-2xl font-bold text-slate-800">Dashboard (Building Next)</div>;
const AssetDirectory = () => <div className="text-2xl font-bold text-slate-800">Asset Directory (Coming Soon)</div>;
const Allocations = () => <div className="text-2xl font-bold text-slate-800">Allocations & Transfers (Coming Soon)</div>;

function App() {
  const token = useAuthStore((state) => state.token);
  const login = useAuthStore((state) => state.login);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    const checkBackend = async () => {
      try {
        await api.get('/health', { timeout: 3000 });
        setBackendStatus('online');
      } catch {
        setBackendStatus('offline');
      }
    };

    checkBackend();
  }, []);

  const handleAuthSuccess = (user: AuthUser) => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      login(savedToken, user.role);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {backendStatus === 'offline' && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Backend is not reachable. Start the server and refresh the page.
        </div>
      )}
      <BrowserRouter>
      <Routes>
        {/* Public Route: If the user has a token, redirect them away from the login page */}
        <Route path="/login" element={!token ? <Login onAuthSuccess={handleAuthSuccess} /> : <Navigate to="/" />} />

        {/* Protected Routes: Wrapped inside the MainLayout shell */}
        <Route element={token ? <MainLayout /> : <Navigate to="/login" />}>
          <Route path="/" element={<Dashboard />} />
          
          {/* We will replace these with actual page components as we build them */}
          <Route path="/org-setup" element={<div className="text-2xl font-bold text-slate-800">Org Setup (Admin Only)</div>} />
          <Route path="/assets" element={<AssetDirectory />} />
          <Route path="/allocations" element={<Allocations />} />
          <Route path="/bookings" element={<div className="text-2xl font-bold text-slate-800">Resource Booking</div>} />
          <Route path="/maintenance" element={<div className="text-2xl font-bold text-slate-800">Maintenance</div>} />
          <Route path="/audits" element={<div className="text-2xl font-bold text-slate-800">Audit Cycles</div>} />
          <Route path="/reports" element={<div className="text-2xl font-bold text-slate-800">Reports</div>} />
          <Route path="/notifications" element={<div className="text-2xl font-bold text-slate-800">Notifications</div>} />
        </Route>

        {/* Catch-all: Redirect unknown URLs to the dashboard */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
    </div>
  );
}

export default App;