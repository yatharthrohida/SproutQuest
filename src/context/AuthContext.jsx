import { useEffect, useState } from 'react';
import { AuthContext } from './authContextValue';
import { INITIAL_HABITS } from '../data/mockData';
import { authApi } from '../services/api';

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

function getOnboardingKey(userId) {
  return `sproutquest_onboarding_${userId}`;
}

/**
 * Temporary per-user onboarding/habits persistence until Phase 4 habit APIs arrive.
 * Never stores authentication status, session tokens, or passwords.
 */
function readLocalOnboarding(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(getOnboardingKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      completed: Boolean(parsed.completed),
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
      habits: Array.isArray(parsed.habits) ? parsed.habits : null,
    };
  } catch {
    return null;
  }
}

function saveLocalOnboarding(userId, data) {
  if (!userId) return;
  try {
    localStorage.setItem(getOnboardingKey(userId), JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

function buildUserState(apiUser, { hasOnboarded, displayName }) {
  const finalName = displayName || apiUser.name || 'Gardener';
  return {
    id: apiUser.id,
    name: finalName,
    email: apiUser.email,
    initials: getInitials(finalName),
    isAuthenticated: true,
    hasOnboarded,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(EMPTY_USER);
  const [onboardedHabits, setOnboardedHabits] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Restore real authenticated session from backend HttpOnly cookie on load/refresh
  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const data = await authApi.getMe();
        if (!active || !data?.user) return;

        const saved = readLocalOnboarding(data.user.id);
        const hasOnboarded = saved ? saved.completed : true;
        setAuthError('');
        setUser(
          buildUserState(data.user, {
            hasOnboarded,
            displayName: saved?.displayName,
          })
        );
        setOnboardedHabits(saved?.habits || INITIAL_HABITS);
      } catch (err) {
        if (!active) return;
        // Treat HTTP 401 as unauthenticated; surface network/server failures separately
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
    const data = await authApi.login({ email: email.trim(), password });
    const apiUser = data.user;
    const saved = readLocalOnboarding(apiUser.id);
    const hasOnboarded = saved ? saved.completed : true;

    const nextUser = buildUserState(apiUser, {
      hasOnboarded,
      displayName: saved?.displayName,
    });
    const nextHabits = saved?.habits || INITIAL_HABITS;

    setUser(nextUser);
    setOnboardedHabits(nextHabits);
    return nextUser;
  };

  const register = async ({ fullName, email, password }) => {
    const data = await authApi.register({
      name: fullName.trim(),
      email: email.trim(),
      password,
    });
    const apiUser = data.user;

    // Newly registered users always go through onboarding first
    saveLocalOnboarding(apiUser.id, {
      completed: false,
      displayName: apiUser.name,
      habits: null,
    });

    const nextUser = buildUserState(apiUser, {
      hasOnboarded: false,
      displayName: apiUser.name,
    });

    setUser(nextUser);
    setOnboardedHabits(null);
    return nextUser;
  };

  const completeOnboarding = ({ name, habits }) => {
    const cleanName = name.trim() || user.name;
    const nextHabits = habits && habits.length > 0 ? habits : INITIAL_HABITS;

    saveLocalOnboarding(user.id, {
      completed: true,
      displayName: cleanName,
      habits: nextHabits,
    });

    setUser((prev) => ({
      ...prev,
      name: cleanName,
      initials: getInitials(cleanName),
      isAuthenticated: true,
      hasOnboarded: true,
    }));
    setOnboardedHabits(nextHabits);
  };

  const logout = async () => {
    const prevUserId = user.id;
    try {
      await authApi.logout();
    } finally {
      if (prevUserId) {
        try {
          localStorage.removeItem(getOnboardingKey(prevUserId));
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
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
