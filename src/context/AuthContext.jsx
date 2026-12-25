import { useEffect, useState } from 'react';
import { AuthContext } from './authContextValue';
import { authApi, habitsApi, profileApi } from '../services/api';

const EMPTY_USER = {
  id: null,
  name: '',
  email: '',
  initials: '',
  isAuthenticated: false,
  hasOnboarded: false,
};

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SQ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function buildUserState(profile) {
  const finalName = profile.name || 'Gardener';
  return {
    id: profile.id,
    name: finalName,
    email: profile.email,
    initials: getInitials(finalName),
    isAuthenticated: true,
    hasOnboarded: Boolean(profile.onboardingCompleted),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(EMPTY_USER);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Restore authenticated session & load persisted profile from PostgreSQL
  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const data = await profileApi.getProfile();
        if (!active || !data?.profile) return;

        setAuthError('');
        setUser(buildUserState(data.profile));
      } catch (err) {
        if (!active) return;
        if (err?.status !== 401) {
          setAuthError(
            err?.message || 'Unable to verify your session right now.'
          );
        } else {
          setAuthError('');
        }
        setUser(EMPTY_USER);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    await authApi.login({ email: email.trim(), password });
    const data = await profileApi.getProfile();
    const nextUser = buildUserState(data.profile);

    setAuthError('');
    setUser(nextUser);
    return nextUser;
  };

  const register = async ({ fullName, email, password }) => {
    await authApi.register({
      name: fullName.trim(),
      email: email.trim(),
      password,
    });
    const data = await profileApi.getProfile();
    const nextUser = buildUserState(data.profile);

    setAuthError('');
    setUser(nextUser);
    return nextUser;
  };

  const updateProfile = async (updates) => {
    const data = await profileApi.updateProfile(updates);
    const nextUser = buildUserState(data.profile);
    setUser(nextUser);
    return nextUser;
  };

  const completeOnboarding = async ({ name, habits }) => {
    const cleanName = name.trim() || user.name;

    // 1. Save selected onboarding habits idempotently to PostgreSQL first
    if (Array.isArray(habits) && habits.length > 0) {
      await habitsApi.importHabits(
        habits.map((h) => ({
          title: h.title,
          icon: h.icon || 'sprout',
          target: h.target || 'Daily',
          frequency: h.frequency || 'daily',
          growthPoints: h.growthPoints || 10,
        }))
      );
    }

    // 2. Persist profile name & onboarding completion flag
    const nextUser = await updateProfile({
      name: cleanName,
      onboardingCompleted: true,
    });

    return nextUser;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setAuthError('');
      setUser(EMPTY_USER);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user.isAuthenticated,
        isLoading,
        authError,
        login,
        register,
        updateProfile,
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
