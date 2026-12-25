import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Tell us what to call you.';
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Name should be at least 2 characters.';
    }

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Create a password to protect your garden.';
    } else if (password.length < 6) {
      nextErrors.password = 'Use at least 6 characters.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    register({ fullName, email });
    navigate('/onboarding');
  };

  return (
    <AuthLayout
      title="Claim your island."
      subtitle="Create your SproutQuest account and start growing daily habits."
      asideHeadline="Small habits. Big blooms."
      asideBody="Build a cozy routine that actually sticks. Pick your daily quests, grow rare plants, and level up your floating garden."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="register-name"
            className="block font-semibold text-sm text-[var(--sq-burgundy)] mb-1.5"
          >
            Full Name
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sq-dusty-rose)]">
              <User className="w-4 h-4" />
            </span>
            <input
              id="register-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
              }}
              placeholder="Alex Rivera"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--sq-ivory)]/75 border text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/60 transition-colors focus:outline-none focus:bg-[var(--sq-cream)] ${
                errors.fullName
                  ? 'border-[var(--sq-error)] focus:border-[var(--sq-error)]'
                  : 'border-[var(--sq-border)] focus:border-[var(--sq-burgundy)]'
              }`}
            />
          </div>
          {errors.fullName && (
            <p className="mt-1 text-xs font-medium text-[var(--sq-error)]" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="register-email"
            className="block font-semibold text-sm text-[var(--sq-burgundy)] mb-1.5"
          >
            Email
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sq-dusty-rose)]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="alex@sproutquest.app"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[var(--sq-ivory)]/75 border text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/60 transition-colors focus:outline-none focus:bg-[var(--sq-cream)] ${
                errors.email
                  ? 'border-[var(--sq-error)] focus:border-[var(--sq-error)]'
                  : 'border-[var(--sq-border)] focus:border-[var(--sq-burgundy)]'
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[var(--sq-error)]" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="register-password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          error={errors.password}
        />

        {/* Confirm Password */}
        <PasswordInput
          id="register-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }
          }}
          placeholder="Repeat your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        {/* Submit */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] text-[var(--sq-ivory)] font-semibold text-sm sm:text-base transition-colors shadow-sm cursor-pointer mt-2"
        >
          <span>Create Account &amp; Grow</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--sq-border)] text-center text-sm text-[var(--sq-text-muted)]">
        <span>Already have a garden? </span>
        <Link
          to="/login"
          className="font-bold text-[var(--sq-burgundy)] hover:text-[var(--sq-wine)] underline decoration-[var(--sq-dusty-rose)] underline-offset-2"
        >
          Log in here
        </Link>
      </div>
    </AuthLayout>
  );
}
