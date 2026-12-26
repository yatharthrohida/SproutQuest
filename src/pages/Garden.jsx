import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flame, Flower2, Leaf, RefreshCw, Sparkles, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import GardenScene from '../components/GardenScene';
import CustomGarden from '../components/CustomGarden';
import { getCompletionStatusMessage } from '../data/mockData';
import { getLocalDateString, habitsApi } from '../services/api';

function Stat({ icon: Icon, label, value, detail }) {
  return <div className="border-b border-[var(--sq-border)] py-3 sm:border-b-0 sm:border-l sm:pl-5 first:border-l-0 first:pl-0"><div className="flex items-center gap-2 text-[var(--sq-text-muted)]"><Icon size={15} /><span className="text-[10px] font-bold uppercase tracking-[.13em]">{label}</span></div><p className="mt-1 font-display text-2xl font-semibold text-[var(--sq-burgundy)]">{value}</p><p className="text-[11px] text-[var(--sq-text-muted)]">{detail}</p></div>;
}

export default function Garden() {
  const today = useMemo(() => getLocalDateString(), []);
  const [habits, setHabits] = useState([]);
  const [progress, setProgress] = useState({ totalGrowthPoints: 0, currentStreak: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [busyHabitId, setBusyHabitId] = useState(null);
  const [error, setError] = useState('');

  const loadGarden = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setIsLoading(true);
    try {
      const [habitsResponse, progressResponse] = await Promise.all([habitsApi.list(today), habitsApi.getProgress(today)]);
      setHabits(Array.isArray(habitsResponse.habits) ? habitsResponse.habits : []);
      setProgress(progressResponse.progress || { totalGrowthPoints: 0, currentStreak: 0 });
      setError('');
    } catch (err) {
      setError(err.message || 'Your garden could not be loaded. Please try again.');
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, [today]);

  useEffect(() => { loadGarden(); }, [loadGarden]);

  const handleToggleHabit = async (habitId) => {
    const habit = habits.find((item) => item.id === habitId);
    if (!habit || busyHabitId) return;
    setBusyHabitId(habitId);
    setError('');
    try {
      if (habit.completed) await habitsApi.undoCompletion(habitId, today);
      else await habitsApi.complete(habitId, today);
      await loadGarden({ quiet: true });
    } catch (err) {
      setError(err.message || 'Could not tend this plant. Please try again.');
    } finally {
      setBusyHabitId(null);
    }
  };

  const completedCount = habits.filter((habit) => habit.completed).length;
  const statusMessage = getCompletionStatusMessage(completedCount, habits.length);

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[var(--sq-ivory)] text-[var(--sq-text)]">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-7 lg:px-10 lg:py-9 md:pb-8">
        <div className="mx-auto max-w-[1280px] space-y-7">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[.2em] text-[var(--sq-sage)]">YOUR LITTLE CORNER OF THE WORLD</p>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-[var(--sq-burgundy)] sm:text-5xl">My Garden</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sq-text-muted)]">A living record of the promises you keep. Choose a plant to tend it with today’s habit.</p>
            </div>
            <button type="button" onClick={() => loadGarden()} disabled={isLoading} className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] bg-[var(--sq-cream)] px-4 py-2.5 text-xs font-bold text-[var(--sq-burgundy)] transition hover:border-[var(--sq-gold)] disabled:opacity-50"><RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} /> Refresh</button>
          </header>

          <section className="grid grid-cols-2 gap-x-5 sm:grid-cols-4">
            <Stat icon={Sparkles} label="Growth" value={progress.totalGrowthPoints?.toLocaleString?.() || 0} detail="Points from completed habits" />
            <Stat icon={Flame} label="Streak" value={`${progress.currentStreak || 0} days`} detail="Days in a row you showed up" />
            <Stat icon={Flower2} label="Today" value={`${completedCount}/${habits.length}`} detail="Habits completed today" />
            <Stat icon={Sprout} label="Plants" value={habits.length} detail="One plant for each habit" />
          </section>

          {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sq-error)]/30 bg-[var(--sq-cream)] px-4 py-3 text-sm text-[var(--sq-error)]"><span>{error}</span><button type="button" onClick={() => loadGarden()} className="font-bold underline">Retry</button></div>}

          {isLoading ? <div className="rounded-3xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-16 text-center text-sm text-[var(--sq-text-muted)]"><Sprout className="mx-auto mb-3 animate-pulse" size={28} />The grove is waking up…</div> : habits.length === 0 ? <div className="rounded-3xl border border-dashed border-[var(--sq-border-strong)] bg-[var(--sq-cream)] px-6 py-16 text-center"><Leaf className="mx-auto mb-3 text-[var(--sq-sage)]" size={34} /><h2 className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Plant your first seed</h2><p className="mx-auto mt-2 max-w-md text-sm text-[var(--sq-text-muted)]">Add a habit and it will become a plant in your grove. Every completed day helps it grow.</p><Link to="/habits" className="mt-5 inline-flex rounded-full bg-[var(--sq-burgundy)] px-5 py-3 text-sm font-bold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)]">Create a habit</Link></div> : <GardenScene habits={habits} growthPoints={progress.totalGrowthPoints || 0} statusMessage={statusMessage} onToggleHabit={handleToggleHabit} busyHabitId={busyHabitId} />}

          <CustomGarden growthPoints={progress.totalGrowthPoints || 0} />
          <p className="flex items-center gap-2 text-xs text-[var(--sq-text-muted)]"><Leaf size={13} /> Your habit grove grows as you complete habits. Your flower garden is yours to arrange, and planted flowers can always be returned to your collection.</p>
        </div>
      </main>
    </div>
  );
}
