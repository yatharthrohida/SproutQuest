import { useState } from 'react';
import { AuthContext } from './authContextValue';
import { INITIAL_HABITS } from '../data/mockData';

const STORAGE_KEY = 'sproutquest_temp_session';

const EMPTY_USER = {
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

function loadSavedSession() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user?.isAuthenticated) return null;
    return {
      user: {
        name: String(parsed.user.name || ''),
        email: String(parsed.user.email || ''),
        initials: getInitials(parsed.user.name),
        isAuthenticated: Boolean(parsed.user.isAuthenticated),
        hasOnboarded: Boolean(parsed.user.hasOnboarded),
      },
      onboardedHabits: Array.isArray(parsed.onboardedHabits)
        ? parsed.onboardedHabits
        : null,
      remembered: Boolean(localStorage.getItem(STORAGE_KEY)),
    };
  } catch {
    return null;
  }
}

/**
 * Temporary client-side session persistence.
 * Stores only non-sensitive profile/onboarding state (never passwords).
 */
function saveTempSession(payload, persistent) {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    const storage = persistent ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota/privacy mode errors in simulated auth
  }
}

function clearTempSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [initialSession] = useState(() => loadSavedSession());

  const [user, setUser] = useState(
    () => initialSession?.user || EMPTY_USER
  );
  const [onboardedHabits, setOnboardedHabits] = useState(
    () => initialSession?.onboardedHabits || null
  );
  const [isPersistent, setIsPersistent] = useState(
    () => initialSession?.remembered ?? true
  );

  const login = ({ email, rememberMe = true }) => {
    const cleanEmail = email.trim();
    const derivedName = cleanEmail.split('@')[0] || 'Gardener';
    const cleanName =
      derivedName.charAt(0).toUpperCase() + derivedName.slice(1);

    const nextUser = {
      name: user.email === cleanEmail && user.name ? user.name : cleanName,
      email: cleanEmail,
      initials: getInitials(
        user.email === cleanEmail && user.name ? user.name : cleanName
      ),
      isAuthenticated: true,
      hasOnboarded: true,
    };

    const nextHabits = onboardedHabits || INITIAL_HABITS;
    setIsPersistent(rememberMe);
    setUser(nextUser);
    setOnboardedHabits(nextHabits);
    saveTempSession({ user: nextUser, onboardedHabits: nextHabits }, rememberMe);
  };

  const register = ({ fullName, email }) => {
    const cleanName = fullName.trim();
    const nextUser = {
      name: cleanName,
      email: email.trim(),
      initials: getInitials(cleanName),
      isAuthenticated: true,
      hasOnboarded: false,
    };

    setIsPersistent(true);
    setUser(nextUser);
    setOnboardedHabits(null);
    saveTempSession({ user: nextUser, onboardedHabits: null }, true);
  };

  const completeOnboarding = ({ name, habits }) => {
    const cleanName = name.trim() || user.name;
    const nextUser = {
      ...user,
      name: cleanName,
      initials: getInitials(cleanName),
      isAuthenticated: true,
      hasOnboarded: true,
    };
    const nextHabits =
      habits && habits.length > 0 ? habits : INITIAL_HABITS;

    setUser(nextUser);
    setOnboardedHabits(nextHabits);
    saveTempSession(
      { user: nextUser, onboardedHabits: nextHabits },
      isPersistent
    );
  };

  const logout = () => {
    clearTempSession();
    setUser(EMPTY_USER);
    setOnboardedHabits(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        onboardedHabits,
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
