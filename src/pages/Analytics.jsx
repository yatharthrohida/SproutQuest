import { useCallback, useEffect, useState } from 'react';
import { Activity, CalendarDays, Flame, RefreshCw, Sparkles, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { getLocalDateString, habitsApi } from '../services/api';

function Metric({ icon: Icon, label, value, detail }) {
  return <div className="border-b border-[var(--sq-border)] py-4 sm:border-b-0 sm:border-l sm:pl-5 first:border-l-0 first:pl-0"><div className="flex items-center gap-2 text-[var(--sq-text-muted)]"><Icon size={15} /><span className="text-[10px] font-bold uppercase tracking-[.13em]">{label}</span></div><p className="mt-2 font-display text-3xl font-semibold text-[var(--sq-burgundy)]">{value}</p><p className="mt-1 text-[11px] text-[var(--sq-text-muted)]">{detail}</p></div>;
}

export default function Analytics() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await habitsApi.getProgress(getLocalDateString());
      if (!response?.progress || !Array.isArray(response.progress.weeklyActivity)) {
        throw new Error('The server returned an incomplete progress report. Please refresh and try again.');
      }
      setProgress(response.progress);
    } catch (err) {
      setError(err.message || 'Could not load your analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const week = Array.isArray(progress?.weeklyActivity) ? progress.weeklyActivity : [];
  const completed = week.reduce((sum, day) => sum + (Number(day.completed) || 0), 0);
  const possible = week.reduce((sum, day) => sum + (Number(day.total) || 0), 0);
  const rate = possible ? Math.min(100, Math.round((completed / possible) * 100)) : 0;
  const bestDay = week.reduce((best, day) => Number(day.completed) > Number(best?.completed || 0) ? day : best, null);
  const noHabits = !loading && !error && Number(progress?.totalActiveHabits || 0) === 0;

  return (
    <PageLayout eyebrow="THE RECORD OF YOUR RETURN" title="Your progress" description="A clear view of the effort you have put into showing up.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--sq-text-muted)]">This week · Monday to Sunday</p>
        <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] bg-[var(--sq-cream)] px-4 py-2 text-xs font-bold text-[var(--sq-burgundy)] transition hover:border-[var(--sq-gold)] disabled:opacity-50"><RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh report</button>
      </div>

      {error && <div role="alert" className="rounded-2xl border border-[var(--sq-error)]/30 bg-[var(--sq-cream)] p-5 text-sm text-[var(--sq-error)]"><p className="font-bold">Your report could not be loaded.</p><p className="mt-1">{error}</p><button type="button" onClick={load} className="mt-3 font-bold underline">Try again</button></div>}

      <section className="grid grid-cols-2 gap-x-5 sm:grid-cols-4">
        <Metric icon={Sparkles} label="Lifetime growth" value={loading ? '—' : (progress?.totalGrowthPoints || 0).toLocaleString()} detail="Growth points earned" />
        <Metric icon={Flame} label="Current streak" value={loading ? '—' : `${progress?.currentStreak || 0} days`} detail="Consecutive active days" />
        <Metric icon={Target} label="Today's habits" value={loading ? '—' : `${progress?.completedToday || 0}/${progress?.totalActiveHabits || 0}`} detail="Completed today" />
        <Metric icon={TrendingUp} label="Weekly completion" value={loading ? '—' : `${rate}%`} detail={`${completed} of ${possible} habit-days`} />
      </section>

      {!loading && !error && noHabits ? <div className="rounded-3xl border border-dashed border-[var(--sq-border-strong)] bg-[var(--sq-cream)] px-6 py-12 text-center"><CalendarDays className="mx-auto mb-3 text-[var(--sq-sage)]" size={30} /><h2 className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Your first week starts with one habit.</h2><p className="mt-2 text-sm text-[var(--sq-text-muted)]">Create a habit and your activity will appear here as you complete it.</p><Link to="/habits" className="mt-5 inline-flex rounded-full bg-[var(--sq-burgundy)] px-5 py-3 text-sm font-bold text-[var(--sq-ivory)]">Create a habit</Link></div> : <section className="rounded-[28px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-card)] sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.18em] text-[var(--sq-sage)]">YOUR WEEK, AT A GLANCE</p><h2 className="mt-1 font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Consistency over perfection.</h2></div><div className="text-right"><p className="font-display text-3xl font-semibold text-[var(--sq-burgundy)]">{loading ? '—' : `${rate}%`}</p><p className="text-[10px] uppercase tracking-[.13em] text-[var(--sq-text-muted)]">Completion rate</p></div></div>
        {loading ? <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[var(--sq-ivory)]" /> : <div className="mt-8 grid grid-cols-7 gap-2 sm:gap-4">
          {week.map((day) => {
            const denominator = Number(day.total) || 0;
            const count = Number(day.completed) || 0;
            const height = denominator > 0 ? Math.max(5, Math.min(100, count / denominator * 100)) : 5;
            const full = denominator > 0 && count >= denominator;
            return <div key={day.date || day.day} className="flex min-w-0 flex-col items-center gap-2">
              <div className="flex h-44 w-full items-end justify-center rounded-2xl bg-[var(--sq-ivory)] p-1.5 sm:p-2">
                <div className={`w-full max-w-12 rounded-t-xl transition-all duration-700 ${full ? 'bg-[var(--sq-sage)]' : count ? 'bg-[var(--sq-dusty-rose)]' : 'bg-[var(--sq-border-strong)]'}`} style={{ height: `${height}%` }} title={`${day.day}: ${count} of ${denominator} habits`} />
              </div>
              <span className={`text-[11px] font-bold ${day.isToday ? 'text-[var(--sq-burgundy)]' : 'text-[var(--sq-text-muted)]'}`}>{day.day}</span>
              <span className="text-[10px] tabular-nums text-[var(--sq-text-muted)]">{count}/{denominator}</span>
            </div>;
          })}
        </div>}
        {!loading && bestDay && <p className="mt-5 flex items-center gap-2 border-t border-[var(--sq-border)] pt-4 text-xs text-[var(--sq-text-muted)]"><Activity size={14} className="text-[var(--sq-sage)]" /> Your strongest day this week: <strong className="text-[var(--sq-burgundy)]">{bestDay.day}</strong> with {bestDay.completed} completed.</p>}
      </section>}
      <p className="text-[11px] leading-5 text-[var(--sq-text-muted)]">Lifetime points and streaks come from saved completions. The chart shows the current Monday–Sunday week; historical month-by-month reporting is not yet stored by the API.</p>
    </PageLayout>
  );
}
