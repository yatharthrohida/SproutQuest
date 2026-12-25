import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, Info } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [forgotNotice, setForgotNotice] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'That does not look like a valid email.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    login({ email: email.trim(), rememberMe });
    navigate('/');
  };

  return (
    <AuthLayout
      title="We're so back."
      subtitle="Log in to check on your sprouts and today's quests."
      asideHeadline="Your garden missed you."
      asideBody="Pick up your streak right where you left off. Check off today's quests and watch your floating island bloom."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
            className="block font-semibold text-sm text-[var(--sq-burgundy)] mb-1.5"
          >
            Email
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sq-dusty-rose)]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              id="login-email"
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
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          autoComplete="current-password"
          error={errors.password}
        />

        {/* Remember me + Forgot password */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--sq-text-muted)] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-[var(--sq-border-strong)] accent-[var(--sq-burgundy)] cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => setForgotNotice((prev) => !prev)}
            className="text-xs sm:text-sm font-semibold text-[var(--sq-burgundy)] hover:text-[var(--sq-wine)] underline decoration-[var(--sq-dusty-rose)] underline-offset-2 cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {forgotNotice && (
          <div className="flex items-start gap-2 p-3 rounded-2xl bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/55 text-xs text-[var(--sq-burgundy)] font-medium">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--sq-gold)]" />
            <span>
              Password reset emails will arrive once backend auth is connected.
              For this UI preview, enter any valid email and 6+ character password.
            </span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] text-[var(--sq-ivory)] font-semibold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
        >
          <span>Enter My Garden</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[var(--sq-border)] text-center text-sm text-[var(--sq-text-muted)]">
        <span>New to SproutQuest? </span>
        <Link
          to="/register"
          className="font-bold text-[var(--sq-burgundy)] hover:text-[var(--sq-wine)] underline decoration-[var(--sq-dusty-rose)] underline-offset-2"
        >
          Plant your first garden
        </Link>
      </div>
    </AuthLayout>
  );
}
