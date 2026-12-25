import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flower2, Sprout, Flame, Sparkles, RefreshCw, Leaf } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import GardenScene from '../components/GardenScene';
import { getCompletionStatusMessage } from '../data/mockData';
import { getLocalDateString, habitsApi } from '../services/api';

function StatCard({ icon: Icon, label, value, detail }) {
  return <div className="rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4 shadow-[var(--sq-shadow-soft)]"><div className="flex items-center gap-2 text-[var(--sq-text-muted)]"><Icon className="h-4 w-4 text-[var(--sq-terracotta)]" /><span className="text-xs font-semibold">{label}</span></div><p className="mt-2 font-display text-2xl font-bold text-[var(--sq-burgundy)]">{value}</p><p className="mt-0.5 text-xs text-[var(--sq-text-muted)]">{detail}</p></div>;
}

export default function Garden() {
  const today = useMemo(() => getLocalDateString(), []);
  const [habits, setHabits] = useState([]);
  const [progress, setProgress] = useState({ totalGrowthPoints: 0, currentStreak: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGarden = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [habitsResponse, progressResponse] = await Promise.all([habitsApi.list(today), habitsApi.getProgress(today)]);
      setHabits(habitsResponse.habits || []);
      setProgress({ totalGrowthPoints: progressResponse.progress?.totalGrowthPoints || 0, currentStreak: progressResponse.progress?.currentStreak || 0 });
    } catch (err) {
      setError(err.message || 'Your garden could not be loaded. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [today]);

  useEffect(() => { loadGarden(); }, [loadGarden]);

  const completedCount = habits.filter((habit) => habit.completed).length;
  const totalCount = habits.length;
  const allCompleted = totalCount > 0 && completedCount === totalCount;
  const statusMessage = getCompletionStatusMessage(completedCount, totalCount);

  return <div className="min-h-screen flex bg-[var(--sq-ivory)] text-[var(--sq-text)] overflow-x-hidden">
    <Sidebar />
    <main className="min-w-0 flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 md:pb-8">
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--sq-gold)]/50 bg-[var(--sq-gold-soft)] px-3 py-1 text-xs font-bold text-[var(--sq-burgundy)]"><Leaf className="h-3.5 w-3.5" />YOUR PERSONAL GROWING SPACE</div><h1 className="font-display text-3xl font-bold text-[var(--sq-burgundy)] sm:text-4xl">My Garden</h1><p className="mt-1 max-w-2xl text-sm text-[var(--sq-text-muted)]">Every completed habit helps your little world grow. Keep showing up and watch it bloom.</p></div><button type="button" onClick={loadGarden} disabled={isLoading} className="inline-flex items-center gap-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-cream)] px-3 py-2 text-sm font-semibold text-[var(--sq-burgundy)] shadow-[var(--sq-shadow-soft)] transition-colors hover:bg-[var(--sq-cream-hover)] disabled:cursor-wait disabled:opacity-60"><RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />Refresh garden</button></header>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Sparkles} label="Growth points" value={progress.totalGrowthPoints.toLocaleString()} detail="Earned from completed habits" />
          <StatCard icon={Flame} label="Current streak" value={`${progress.currentStreak} days`} detail="Your consistency, day by day" />
          <StatCard icon={Flower2} label="Today's blooms" value={`${completedCount}/${totalCount}`} detail="Habits completed today" />
          <StatCard icon={Sprout} label="Growing habits" value={totalCount} detail="Your active garden plots" />
        </section>

        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sq-error)]/25 bg-[var(--sq-cream)] px-4 py-3 text-sm text-[var(--sq-error)]"><span>{error}</span><button type="button" onClick={loadGarden} className="font-bold underline underline-offset-2">Try again</button></div>}

        {isLoading ? <div className="rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-cream)] px-6 py-16 text-center shadow-[var(--sq-shadow-card)]"><Sprout className="mx-auto h-8 w-8 animate-pulse text-[var(--sq-sage)]" /><p className="mt-3 font-semibold text-[var(--sq-burgundy)]">Checking on your plants...</p></div> : habits.length === 0 ? <div className="rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-cream)] px-6 py-14 text-center shadow-[var(--sq-shadow-card)]"><Sprout className="mx-auto h-10 w-10 text-[var(--sq-sage)]" /><h2 className="mt-3 font-display text-2xl font-bold text-[var(--sq-burgundy)]">A fresh patch of earth</h2><p className="mx-auto mt-2 max-w-md text-sm text-[var(--sq-text-muted)]">You haven't added any habits yet. Head to your dashboard and plant your first one.</p><a href="/" className="mt-5 inline-flex rounded-xl bg-[var(--sq-burgundy)] px-4 py-2.5 text-sm font-semibold text-[var(--sq-ivory)] transition-colors hover:bg-[var(--sq-dark-wine)]">Go to dashboard</a></div> : <>
          <GardenScene habits={habits.slice(0, 6)} growthPoints={progress.totalGrowthPoints} statusMessage={statusMessage} allCompleted={allCompleted} />
          {habits.length > 6 && <p className="text-center text-xs text-[var(--sq-text-muted)]">The illustrated island shows six plots. All {habits.length} habits are tracked below.</p>}
          <section className="rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-4 shadow-[var(--sq-shadow-card)] sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-display text-xl font-bold text-[var(--sq-burgundy)]">Your growing habits</h2><p className="mt-0.5 text-xs text-[var(--sq-text-muted)]">Each plot reflects today's completion status.</p></div><span className="rounded-full bg-[var(--sq-sage-soft)] px-3 py-1 text-xs font-bold text-[var(--sq-burgundy)]">{completedCount} blooming</span></div>
            <div className="grid gap-2 sm:grid-cols-2">{habits.map((habit) => <div key={habit.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-ivory)]/70 p-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${habit.completed ? 'bg-[var(--sq-sage-soft)] text-[var(--sq-sage)]' : 'bg-[var(--sq-blush)]/40 text-[var(--sq-terracotta)]'}`}>{habit.completed ? <Flower2 className="h-4 w-4" /> : <Sprout className="h-4 w-4" />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[var(--sq-burgundy)]">{habit.title}</p><p className="truncate text-xs text-[var(--sq-text-muted)]">{habit.target}</p></div><span className={`shrink-0 text-[10px] font-bold uppercase tracking-wide ${habit.completed ? 'text-[var(--sq-sage)]' : 'text-[var(--sq-text-muted)]'}`}>{habit.completed ? 'Bloomed' : 'Growing'}</span></div>)}</div>
          </section>
        </>}
      </div>
    </main>
  </div>;
}
