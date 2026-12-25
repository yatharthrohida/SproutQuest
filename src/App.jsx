import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';

function ProtectedDashboardRoute({ children }) {
  const { user } = useAuth();
  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!user.hasOnboarded) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}

function OnboardingRoute({ children }) {
  const { user } = useAuth();
  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user.hasOnboarded) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function PublicAuthRoute({ children }) {
  const { user } = useAuth();
  if (user.isAuthenticated) {
    return <Navigate to={user.hasOnboarded ? '/' : '/onboarding'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedDashboardRoute>
                <Dashboard />
              </ProtectedDashboardRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicAuthRoute>
                <Login />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicAuthRoute>
                <Register />
              </PublicAuthRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <OnboardingRoute>
                <Onboarding />
              </OnboardingRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
