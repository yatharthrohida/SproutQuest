import { useEffect, useState } from 'react';
import { AuthContext } from './authContextValue';
import { INITIAL_HABITS } from '../data/mockData';
import { authApi, profileApi } from '../services/api';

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

function getHabitsCacheKey(userId) {
  return `sproutquest_habits_temp_${userId}`;
}

/**
 * Temporary per-user habits cache until Phase 3D-B adds PostgreSQL habit APIs.
 * Profile name and onboarding completion are persisted in PostgreSQL via /api/profile.
 */
function readCachedHabits(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(getHabitsCacheKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedHabits(userId, habits) {
  if (!userId || !Array.isArray(habits)) return;
  try {
    localStorage.setItem(getHabitsCacheKey(userId), JSON.stringify(habits));
  } catch {
    // Ignore storage errors
  }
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
  const [onboardedHabits, setOnboardedHabits] = useState(null);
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
        setOnboardedHabits(readCachedHabits(data.profile.id) || INITIAL_HABITS);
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
        setOnboardedHabits(null);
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
    setOnboardedHabits(readCachedHabits(data.profile.id) || INITIAL_HABITS);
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
    setOnboardedHabits(null);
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
    const nextHabits = habits && habits.length > 0 ? habits : INITIAL_HABITS;

    const nextUser = await updateProfile({
      name: cleanName,
      onboardingCompleted: true,
    });

    saveCachedHabits(nextUser.id, nextHabits);
    setOnboardedHabits(nextHabits);
    return nextUser;
  };

  const logout = async () => {
    const prevUserId = user.id;
    try {
      await authApi.logout();
    } finally {
      if (prevUserId) {
        try {
          localStorage.removeItem(getHabitsCacheKey(prevUserId));
        } catch {
          // Ignore storage errors
        }
      }
      setAuthError('');
      setUser(EMPTY_USER);
      setOnboardedHabits(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user.isAuthenticated,
        onboardedHabits,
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
