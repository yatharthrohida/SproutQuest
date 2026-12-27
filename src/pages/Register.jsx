import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import Button from '../components/Button';
import Input from '../components/Input';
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
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    } else if (password.length < 8) {
      nextErrors.password = 'Use at least 8 characters.';
    } else if (new TextEncoder().encode(password).length > 72) {
      nextErrors.password = 'Password must not exceed 72 bytes.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register({ fullName, email, password });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      if (err.errors) {
        setErrors({
          fullName: err.errors.name || '',
          email: err.errors.email || '',
          password: err.errors.password || '',
        });
      }
      setSubmitError(err.message || 'Unable to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your SproutQuest account and start building daily habits."
      asideHeadline="Small habits. Big blooms."
      asideBody="Build a routine that feels good to return to. Grow your garden one day at a time."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[var(--sq-error)]/35 bg-[var(--sq-error)]/10 p-3 text-sm font-medium text-[var(--sq-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          id="register-name"
          label="Full name"
          type="text"
          value={fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
            if (submitError) setSubmitError('');
          }}
          placeholder="Your name"
          autoComplete="name"
          error={errors.fullName}
        />

        <Input
          id="register-email"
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
          id="register-password"
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            if (submitError) setSubmitError('');
          }}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }
          }}
          placeholder="Repeat your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full">
          <span>{isSubmitting ? 'Creating account…' : 'Create account'}</span>
          {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </Button>
      </form>

      <div className="mt-6 border-t border-[var(--sq-border)] pt-5 text-center text-sm text-[var(--sq-muted)]">
        <span>Already have an account? </span>
        <Link
          to="/login"
          className="font-semibold text-[var(--sq-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
