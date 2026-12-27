import { useEffect, useState } from 'react';
import { Check, MoonStar, Palette, Save, Sun, UserRound, BookOpen, WandSparkles } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { profileApi } from '../services/api';
import { useAuth } from '../context/useAuth';

const THEMES = [
  { id: 'light', name: 'Light', detail: 'A clear, bright workspace', icon: Sun, swatches: ['var(--sq-bg)', 'var(--sq-surface)', 'var(--sq-accent)'] },
  { id: 'dark', name: 'Dark', detail: 'A quiet, low-light workspace', icon: MoonStar, swatches: ['var(--sq-dark-bg)', 'var(--sq-dark-surface)', 'var(--sq-dark-accent)'] },
  { id: 'system', name: 'System', detail: 'Follow your device appearance', icon: Palette, swatches: ['var(--sq-bg)', 'var(--sq-surface)', 'var(--sq-accent)'] },
];

export default function Settings() {
  const { user } = useAuth();
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [theme, setTheme] = useState('light');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [startPage, setStartPage] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem('sproutquest_theme');
      const savedTheme = storedTheme === 'dark' || storedTheme === 'moonlit'
        ? 'dark'
        : storedTheme === 'system' ? 'system' : 'light';
      const savedMotion = localStorage.getItem('sproutquest_reduce_motion') === 'true';
      const savedStartPage = localStorage.getItem('sproutquest_start_page') || 'dashboard';
      setTheme(savedTheme);
      setReduceMotion(savedMotion);
      setStartPage(savedStartPage);
      document.documentElement.dataset.theme = savedTheme;
      document.documentElement.classList.toggle('sq-reduce-motion', savedMotion);
      localStorage.setItem('sproutquest_theme', savedTheme);
    } catch {
      // Keep the default appearance if storage is unavailable.
    }

    let active = true;
    profileApi.getProfile().then((response) => {
      if (active) {
        setName(response.profile?.name || '');
        setEmail(response.profile?.email || '');
      }
    }).catch((err) => {
      if (active) setError(err.message || 'Could not load profile settings.');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const applyTheme = (nextTheme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('sproutquest_theme', nextTheme);
    } catch {
      // Local preference only.
    }
  };

  const applyStartPage = (page) => {
    setStartPage(page);
    try {
      localStorage.setItem('sproutquest_start_page', page);
    } catch {
      // Local preference only.
    }
  };

  const applyMotion = (enabled) => {
    setReduceMotion(enabled);
    document.documentElement.classList.toggle('sq-reduce-motion', enabled);
    try {
      localStorage.setItem('sproutquest_reduce_motion', String(enabled));
    } catch {
      // Local preference only.
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await profileApi.updateProfile({ name: name.trim() });
      setName(response.profile.name);
      setMessage('Your profile has been updated.');
    } catch (err) {
      setError(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout
      eyebrow="Your account"
      title="Settings"
      description="Choose how SproutQuest looks and behaves, and keep your account details up to date."
    >
      <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-4">
          <Card padding="lg">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
                <Palette size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--sq-text)]">Appearance</h2>
                <p className="text-sm text-[var(--sq-muted)]">Choose Light, Dark, or follow your system.</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {THEMES.map(({ id, name: label, detail, icon: Icon, swatches }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyTheme(id)}
                  aria-pressed={theme === id}
                  className={[
                    'min-h-32 rounded-xl border p-3 text-left transition-colors',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]',
                    theme === id
                      ? 'border-[var(--sq-accent)] bg-[var(--sq-surface-subtle)]'
                      : 'border-[var(--sq-border)] bg-[var(--sq-surface)] hover:border-[var(--sq-accent)]',
                  ].join(' ')}
                >
                  <div className="mb-3 flex h-10 overflow-hidden rounded-lg border border-[var(--sq-border)]">
                    {swatches.map((color, index) => (
                      <span key={index} className="flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--sq-text)]">
                      <Icon size={15} aria-hidden="true" />
                      {label}
                    </span>
                    {theme === id && <Check size={16} className="text-[var(--sq-accent)]" aria-label="Selected" />}
                  </div>
                  <p className="mt-1 text-sm text-[var(--sq-muted)]">{detail}</p>
                </button>
              ))}
            </div>

            <label className="mt-5 flex min-h-16 cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-4 py-3">
              <span>
                <span className="block text-sm font-semibold text-[var(--sq-text)]">Reduce motion</span>
                <span className="mt-0.5 block text-sm text-[var(--sq-muted)]">Tone down movement and transitions.</span>
              </span>
              <input
                type="checkbox"
                checked={reduceMotion}
                onChange={(event) => applyMotion(event.target.checked)}
                className="h-5 w-5 shrink-0 accent-[var(--sq-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
              />
            </label>

            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold text-[var(--sq-text)]">Open SproutQuest on</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'dashboard', label: 'Dashboard', detail: 'Your daily overview' },
                  { id: 'garden', label: 'My Garden', detail: 'Go straight to the grove' },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => applyStartPage(option.id)}
                    aria-pressed={startPage === option.id}
                    className={[
                      'min-h-16 rounded-xl border p-3 text-left transition-colors',
                      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]',
                      startPage === option.id
                        ? 'border-[var(--sq-accent)] bg-[var(--sq-surface-subtle)]'
                        : 'border-[var(--sq-border)] bg-[var(--sq-surface)] hover:border-[var(--sq-accent)]',
                    ].join(' ')}
                  >
                    <span className="block text-sm font-semibold text-[var(--sq-text)]">{option.label}</span>
                    <span className="mt-1 block text-sm text-[var(--sq-muted)]">{option.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
                <UserRound size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--sq-text)]">Profile information</h2>
                <p className="text-sm text-[var(--sq-muted)]">Your name is shown around your garden.</p>
              </div>
            </div>

            <form onSubmit={save} className="space-y-4">
              {error && <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>}
              {message && (
                <p role="status" className="flex items-center gap-2 text-sm font-semibold text-[var(--sq-accent)]">
                  <Check size={15} aria-hidden="true" />
                  {message}
                </p>
              )}
              <Input
                label="Display name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={loading || saving}
                maxLength={60}
                required
              />
              <Input
                label="Email address"
                type="email"
                value={email}
                readOnly
                hint="Email address cannot be changed here."
                className="cursor-not-allowed bg-[var(--sq-surface-subtle)]"
              />
              <Button type="submit" disabled={loading || saving || !name.trim()}>
                <Save size={15} aria-hidden="true" />
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
            </form>
          </Card>
        </div>

        <aside className="h-fit">
          <Card padding="lg">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
                <BookOpen size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--sq-text)]">The Chronicles</h2>
                <p className="text-sm text-[var(--sq-muted)]">The story behind your garden.</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-[var(--sq-muted)]">
              The valley has a history, and your habits are writing its next chapter. You can revisit the introduction whenever you like.
            </p>
            <Button
              variant="secondary"
              className="mt-5"
              onClick={() => window.dispatchEvent(new Event('sproutquest:replay-story'))}
            >
              <WandSparkles size={15} aria-hidden="true" />
              Replay the story
            </Button>
            <div className="mt-6 border-t border-[var(--sq-border)] pt-4">
              <p className="text-sm font-semibold text-[var(--sq-text)]">Local preferences</p>
              <p className="mt-1 text-sm leading-6 text-[var(--sq-muted)]">
                Theme, motion, and start-page choices are saved in this browser. Your profile name is saved to your SproutQuest account.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </PageLayout>
  );
}
