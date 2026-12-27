import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Info } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { login, authError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'That does not look like a valid email.';
    }
    if (!password) nextErrors.password = 'Please enter your password.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const nextUser = await login({ email: email.trim(), password });
      navigate(nextUser.hasOnboarded ? '/' : '/onboarding', { replace: true });
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setSubmitError(err.message || 'Unable to log in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to check on your garden and today's habits."
      asideHeadline="A little progress grows into something beautiful."
      asideBody="Pick up where you left off. Your habits, progress, and garden are right where you left them."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {(submitError || authError) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[var(--sq-error)]/35 bg-[var(--sq-error)]/10 p-3 text-sm font-medium text-[var(--sq-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError || authError}</span>
          </div>
        )}

        <Input
          id="login-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            if (submitError) setSubmitError('');
          }}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            if (submitError) setSubmitError('');
          }}
          autoComplete="current-password"
          error={errors.password}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-[var(--sq-muted)]">
            Secured with an HttpOnly session cookie
          </span>
          <button
            type="button"
            onClick={() => setForgotNotice((prev) => !prev)}
            aria-expanded={forgotNotice}
            className="min-h-10 rounded-lg px-1 text-sm font-semibold text-[var(--sq-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
          >
            Forgot password?
          </button>
        </div>

        {forgotNotice && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] p-3 text-sm text-[var(--sq-text)]" role="status">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sq-muted)]" aria-hidden="true" />
            <span>
              Password reset emails are not available yet. For now, sign in with the account you registered.
            </span>
          </div>
        )}

        <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
          <span>{isSubmitting ? 'Signing in…' : 'Sign in'}</span>
          {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </Button>
      </form>

      <div className="mt-6 border-t border-[var(--sq-border)] pt-5 text-center text-sm text-[var(--sq-muted)]">
        <span>New to SproutQuest? </span>
        <Link
          to="/register"
          className="font-semibold text-[var(--sq-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
        >
          Create an account
        </Link>
      </div>
    </AuthLayout>
  );
}
