import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { isAdminLoggedIn } from './store';

function AdminRoute() {
  const [authenticated, setAuthenticated] = useState(isAdminLoggedIn());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthenticated(isAdminLoggedIn());
    setLoading(false);
  }, []);

  if (loading) return null;

  if (!authenticated) {
    return <AdminLogin onLogin={() => setAuthenticated(true)} />;
  }

  return <AdminDashboard />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
