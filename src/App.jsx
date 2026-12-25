import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Dashboard from './pages/Dashboard';
import Garden from './pages/Garden';
import Habits from './pages/Habits';
import Collection from './pages/Collection';
import Analytics from './pages/Analytics';
import Achievements from './pages/Achievements';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';

function SessionLoadingScreen() {
  return <div className="min-h-screen bg-[var(--sq-ivory)] flex flex-col items-center justify-center gap-3 text-[var(--sq-burgundy)]"><div className="w-12 h-12 rounded-2xl bg-[var(--sq-burgundy)] flex items-center justify-center shadow-sm animate-pulse"><Sprout className="w-6 h-6 text-[var(--sq-gold)]" /></div><p className="font-display font-bold text-lg">Checking your garden...</p></div>;
}
function ProtectedDashboardRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoadingScreen />;
  if (!user.isAuthenticated) return <Navigate to="/login" replace />;
  if (!user.hasOnboarded) return <Navigate to="/onboarding" replace />;
  return children;
}
function OnboardingRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoadingScreen />;
  if (!user.isAuthenticated) return <Navigate to="/login" replace />;
  if (user.hasOnboarded) return <Navigate to="/" replace />;
  return children;
}
function PublicAuthRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoadingScreen />;
  if (user.isAuthenticated) return <Navigate to={user.hasOnboarded ? '/' : '/onboarding'} replace />;
  return children;
}
export default function App() {
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<ProtectedDashboardRoute><Dashboard /></ProtectedDashboardRoute>} />
    <Route path="/garden" element={<ProtectedDashboardRoute><Garden /></ProtectedDashboardRoute>} />
    <Route path="/habits" element={<ProtectedDashboardRoute><Habits /></ProtectedDashboardRoute>} />
    <Route path="/collection" element={<ProtectedDashboardRoute><Collection /></ProtectedDashboardRoute>} />
    <Route path="/analytics" element={<ProtectedDashboardRoute><Analytics /></ProtectedDashboardRoute>} />
    <Route path="/achievements" element={<ProtectedDashboardRoute><Achievements /></ProtectedDashboardRoute>} />
    <Route path="/settings" element={<ProtectedDashboardRoute><Settings /></ProtectedDashboardRoute>} />
    <Route path="/login" element={<PublicAuthRoute><Login /></PublicAuthRoute>} />
    <Route path="/register" element={<PublicAuthRoute><Register /></PublicAuthRoute>} />
    <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></BrowserRouter></AuthProvider>;
}
