import { useEffect, useState } from 'react';
import { Check, MoonStar, Palette, Save, Sun, UserRound, BookOpen, WandSparkles } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { profileApi } from '../services/api';
import { useAuth } from '../context/useAuth';

const THEMES = [
  { id: 'light', name: 'Light', detail: 'A clear, bright workspace', icon: Sun, swatches: ['var(--sq-bg)', 'var(--sq-surface)', 'var(--sq-accent)'] },
  { id: 'dark', name: 'Dark', detail: 'A quiet, low-light workspace', icon: MoonStar, swatches: ['var(--sq-bg)', 'var(--sq-surface)', 'var(--sq-accent)'] },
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
      const savedTheme = storedTheme === 'dark' || storedTheme === 'moonlit' ? 'dark' : storedTheme === 'system' ? 'system' : 'light';
      const savedMotion = localStorage.getItem('sproutquest_reduce_motion') === 'true';
      const savedStartPage = localStorage.getItem('sproutquest_start_page') || 'dashboard';
      setTheme(savedTheme);
      setReduceMotion(savedMotion);
      setStartPage(savedStartPage);
      document.documentElement.dataset.theme = savedTheme;
      document.documentElement.classList.toggle('sq-reduce-motion', savedMotion);
      localStorage.setItem('sproutquest_theme', savedTheme);
    } catch { /* Keep the default appearance if storage is unavailable. */ }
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
    try { localStorage.setItem('sproutquest_theme', nextTheme); } catch { /* Local preference only. */ }
  };

  const applyStartPage = (page) => {
    setStartPage(page);
    try { localStorage.setItem('sproutquest_start_page', page); } catch { /* Local preference only. */ }
  };

  const applyMotion = (enabled) => {
    setReduceMotion(enabled);
    document.documentElement.classList.toggle('sq-reduce-motion', enabled);
    try { localStorage.setItem('sproutquest_reduce_motion', String(enabled)); } catch { /* Local preference only. */ }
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
    <PageLayout eyebrow="Your account, your world" title="Settings" description="Shape the space you return to, and keep your account details up to date.">
      <section className="grid gap-7 lg:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-7">
          <section className="rounded-xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-soft)] sm:p-6">
            <div className="mb-5 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--sq-sage-soft)] text-[var(--sq-accent)]"><Palette size={18} /></div><div><h2 className="font-display text-xl font-semibold text-[var(--sq-text)]">Appearance</h2><p className="text-sm text-[var(--sq-muted)]">Choose Light, Dark or follow your system.</p></div></div>
            <div className="grid gap-3 sm:grid-cols-3">
              {THEMES.map(({ id, name: label, detail, icon: Icon, swatches }) => <button key={id} type="button" onClick={() => applyTheme(id)} aria-pressed={theme === id} className={`rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 ${theme === id ? 'border-[var(--sq-gold)] bg-[var(--sq-gold-soft)] shadow-sm' : 'border-[var(--sq-border)] bg-[var(--sq-cream)] hover:border-[var(--sq-sage)]'}`}>
                <div className="mb-3 flex h-14 overflow-hidden rounded-xl border border-black/5">{swatches.map((color) => <span key={color} className="flex-1" style={{ backgroundColor: color }} />)}</div>
                <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-sm font-bold text-[var(--sq-text)]"><Icon size={14} />{label}</span>{theme === id && <Check size={15} className="text-[var(--sq-sage)]" />}</div>
                <p className="mt-1 text-sm text-[var(--sq-muted)]">{detail}</p>
              </button>)}
            </div>
            <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-[var(--sq-ivory)] p-4">
              <span><span className="block text-sm font-bold text-[var(--sq-burgundy)]">Reduce motion</span><span className="mt-0.5 block text-sm text-[var(--sq-muted)]">Tone down movement and transitions.</span></span>
              <input type="checkbox" checked={reduceMotion} onChange={(event) => applyMotion(event.target.checked)} className="h-4 w-4 accent-[var(--sq-burgundy)]" />
            </label>
            <div className="mt-5">
              <p className="mb-2 text-sm font-bold text-[var(--sq-burgundy)]">Open SproutQuest on</p>
              <div className="grid grid-cols-2 gap-2">
                {[{ id: 'dashboard', label: 'Dashboard', detail: 'Your daily overview' }, { id: 'garden', label: 'My Garden', detail: 'Go straight to the grove' }].map((option) => <button key={option.id} type="button" onClick={() => applyStartPage(option.id)} aria-pressed={startPage === option.id} className={`rounded-xl border p-3 text-left transition ${startPage === option.id ? 'border-[var(--sq-gold)] bg-[var(--sq-gold-soft)]' : 'border-[var(--sq-border)] bg-[var(--sq-cream)] hover:border-[var(--sq-sage)]'}`}><span className="block text-xs font-bold text-[var(--sq-burgundy)]">{option.label}</span><span className="mt-1 block text-[10px] text-[var(--sq-text-muted)]">{option.detail}</span></button>)}
              </div>
            </div>
          </section>

          <section className="rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-soft)] sm:p-6">
            <div className="mb-5 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--sq-sage-soft)] text-[var(--sq-sage)]"><UserRound size={18} /></div><div><h2 className="font-display text-xl font-semibold text-[var(--sq-burgundy)]">Profile information</h2><p className="text-xs text-[var(--sq-text-muted)]">Your name is shown around your garden.</p></div></div>
            <form onSubmit={save} className="space-y-4">
              {error && <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>}
              {message && <p role="status" className="flex items-center gap-2 text-sm font-semibold text-[var(--sq-sage)]"><Check size={15} />{message}</p>}
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-[var(--sq-burgundy)]">Display name</span><input value={name} onChange={(event) => setName(event.target.value)} disabled={loading || saving} maxLength={60} required className="sq-input w-full px-4 py-3 text-sm disabled:opacity-60" /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-[var(--sq-burgundy)]">Email address</span><input value={email} readOnly className="w-full cursor-not-allowed rounded-xl border border-[var(--sq-border)] bg-[var(--sq-ivory)] px-4 py-3 text-sm text-[var(--sq-text-muted)]" /></label>
              <button type="submit" disabled={loading || saving || !name.trim()} className="sq-button-primary inline-flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"><Save size={15} />{saving ? 'Saving…' : 'Save profile'}</button>
            </form>
          </section>
        </div>

        <aside className="sq-surface-raised h-fit p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--sq-gold-soft)] text-[var(--sq-gold)]"><BookOpen size={18} /></div><div><h2 className="font-display text-xl font-semibold text-[var(--sq-burgundy)]">The Chronicles</h2><p className="text-xs text-[var(--sq-text-muted)]">The story behind your garden.</p></div></div>
          <p className="text-sm leading-6 text-[var(--sq-text-muted)]">The valley has a history, and your habits are writing its next chapter. You can revisit the prologue whenever you like.</p>
          <button type="button" onClick={() => window.dispatchEvent(new Event('sproutquest:replay-story'))} className="sq-button-secondary mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-xs"><WandSparkles size={14} /> Replay the story</button>
          <div className="mt-7 border-t border-[var(--sq-border)] pt-5"><p className="text-[10px] font-bold tracking-[.16em] text-[var(--sq-text-muted)]">Local preferences</p><p className="mt-2 text-xs leading-5 text-[var(--sq-text-muted)]">Theme, motion and start-page choices are saved in this browser. Your profile name is saved to your SproutQuest account.</p></div>
        </aside>
      </section>
    </PageLayout>
  );
}
