import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import BrandMark from './components/BrandMark';
import StoryIntroGate from './components/StoryIntroGate';
import Dashboard from './pages/Dashboard';
import Garden from './pages/Garden';
import Habits from './pages/Habits';
import Collection from './pages/Collection';
import FlowerShop from './pages/FlowerShop';
import Analytics from './pages/Analytics';
import Achievements from './pages/Achievements';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';

function normalizeTheme(value) {
  if (value === 'dark' || value === 'moonlit') return 'dark';
  if (value === 'system') return 'system';
  return 'light';
}

function SessionLoadingScreen() {
  return <div className="sq-page-backdrop flex min-h-screen flex-col items-center justify-center gap-3 text-[var(--sq-burgundy)]"><BrandMark size={58} className="animate-pulse" /><p className="font-display text-lg font-semibold">The grove is waking up…</p></div>;
}
function ProtectedDashboardRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoadingScreen />;
  if (!user.isAuthenticated) return <Navigate to="/login" replace />;
  if (!user.hasOnboarded) return <Navigate to="/onboarding" replace />;
  return children;
}
function HomeRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoadingScreen />;
  if (!user.isAuthenticated) return <Navigate to="/login" replace />;
  if (!user.hasOnboarded) return <Navigate to="/onboarding" replace />;
  let startPage = 'dashboard';
  try { startPage = localStorage.getItem('sproutquest_start_page') || 'dashboard'; } catch { /* Use dashboard by default. */ }
  if (startPage === 'garden') return <Navigate to="/garden" replace />;
  return <Dashboard />;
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
  useEffect(() => {
    try {
      const savedTheme = normalizeTheme(localStorage.getItem('sproutquest_theme'));
      document.documentElement.dataset.theme = savedTheme;
      localStorage.setItem('sproutquest_theme', savedTheme);
      document.documentElement.classList.toggle('sq-reduce-motion', localStorage.getItem('sproutquest_reduce_motion') === 'true');
    } catch { /* Use the default theme when browser storage is unavailable. */ }
  }, []);

  return <AuthProvider><BrowserRouter><StoryIntroGate><Routes>
    <Route path="/" element={<HomeRoute />} />
    <Route path="/garden" element={<ProtectedDashboardRoute><Garden /></ProtectedDashboardRoute>} />
    <Route path="/habits" element={<ProtectedDashboardRoute><Habits /></ProtectedDashboardRoute>} />
    <Route path="/collection" element={<ProtectedDashboardRoute><Collection /></ProtectedDashboardRoute>} />
    <Route path="/shop" element={<ProtectedDashboardRoute><FlowerShop /></ProtectedDashboardRoute>} />
    <Route path="/analytics" element={<ProtectedDashboardRoute><Analytics /></ProtectedDashboardRoute>} />
    <Route path="/achievements" element={<ProtectedDashboardRoute><Achievements /></ProtectedDashboardRoute>} />
    <Route path="/settings" element={<ProtectedDashboardRoute><Settings /></ProtectedDashboardRoute>} />
    <Route path="/login" element={<PublicAuthRoute><Login /></PublicAuthRoute>} />
    <Route path="/register" element={<PublicAuthRoute><Register /></PublicAuthRoute>} />
    <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></StoryIntroGate></BrowserRouter></AuthProvider>;
}
