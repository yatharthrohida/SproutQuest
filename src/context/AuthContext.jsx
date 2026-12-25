import { useState } from 'react';
import { AuthContext } from './authContextValue';
import { INITIAL_HABITS, USER_PROFILE } from '../data/mockData';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return USER_PROFILE.initials;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState({
    name: USER_PROFILE.name,
    email: '',
    initials: USER_PROFILE.initials,
    isAuthenticated: false,
    hasOnboarded: false,
  });

  const [onboardedHabits, setOnboardedHabits] = useState(null);

  const login = ({ email }) => {
    const derivedName = email.split('@')[0] || USER_PROFILE.name;
    const cleanName =
      derivedName.charAt(0).toUpperCase() + derivedName.slice(1);

    setUser((prev) => ({
      ...prev,
      name: prev.email === email && prev.name ? prev.name : cleanName,
      email,
      initials: getInitials(
        prev.email === email && prev.name ? prev.name : cleanName
      ),
      isAuthenticated: true,
    }));
  };

  const register = ({ fullName, email }) => {
    const cleanName = fullName.trim() || USER_PROFILE.name;
    setUser({
      name: cleanName,
      email: email.trim(),
      initials: getInitials(cleanName),
      isAuthenticated: true,
      hasOnboarded: false,
    });
  };

  const completeOnboarding = ({ name, habits }) => {
    const cleanName = name.trim() || user.name || USER_PROFILE.name;
    setUser((prev) => ({
      ...prev,
      name: cleanName,
      initials: getInitials(cleanName),
      isAuthenticated: true,
      hasOnboarded: true,
    }));
    setOnboardedHabits(
      habits && habits.length > 0 ? habits : INITIAL_HABITS
    );
  };

  const logout = () => {
    setUser({
      name: USER_PROFILE.name,
      email: '',
      initials: USER_PROFILE.initials,
      isAuthenticated: false,
      hasOnboarded: false,
    });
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
