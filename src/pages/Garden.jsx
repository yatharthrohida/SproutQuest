import { useCallback, useEffect, useMemo, useState } from 'react';
import { Flame, Flower2, RefreshCw, Sprout, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import IsometricGrove from '../components/IsometricGrove';
import CustomGarden from '../components/CustomGarden';
import { getCompletionStatusMessage } from '../utils/habitMessages';
import { getLocalDateString, habitsApi } from '../services/api';

function Stat({ icon: Icon, label, value, detail }) {
  return (
    <Card padding="sm" className="min-w-0">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[var(--sq-text)]">{value}</p>
      <p className="mt-1 text-sm leading-5 text-[var(--sq-muted)]">{detail}</p>
    </Card>
  );
}

export default function Garden() {
  const navigate = useNavigate();
  const today = useMemo(() => getLocalDateString(), []);
  const [habits, setHabits] = useState([]);
  const [progress, setProgress] = useState({ totalGrowthPoints: 0, currentStreak: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [busyHabitId, setBusyHabitId] = useState(null);
  const [error, setError] = useState('');

  const loadGarden = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setIsLoading(true);
    try {
      const [habitsResponse, progressResponse] = await Promise.all([
        habitsApi.list(today),
        habitsApi.getProgress(today),
      ]);
      setHabits(Array.isArray(habitsResponse.habits) ? habitsResponse.habits : []);
      setProgress(progressResponse.progress || { totalGrowthPoints: 0, currentStreak: 0 });
      setError('');
    } catch (err) {
      setError(err.message || 'Your garden could not be loaded. Please try again.');
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, [today]);

  useEffect(() => {
    loadGarden();
  }, [loadGarden]);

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
    <PageLayout
      eyebrow="Your garden"
      title="My Garden"
      description="A living record of the habits you keep. Tend a plant by completing its habit for today."
      action={(
        <Button variant="secondary" onClick={() => loadGarden()} disabled={isLoading}>
          <RefreshCw size={16} aria-hidden="true" className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </Button>
      )}
    >
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" aria-label="Garden statistics">
        <Stat icon={Sprout} label="Growth" value={(progress.totalGrowthPoints || 0).toLocaleString()} detail="Points earned" />
        <Stat icon={Flame} label="Streak" value={(progress.currentStreak || 0) + ' days'} detail="Days in a row" />
        <Stat icon={Flower2} label="Today" value={completedCount + '/' + habits.length} detail="Habits completed" />
        <Stat icon={Leaf} label="Plants" value={habits.length} detail="One for each habit" />
      </section>

      {error && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-error)]/35">
          <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => loadGarden()}>Try again</Button>
        </Card>
      )}

      {isLoading ? (
        <Card className="py-14 text-center" aria-live="polite">
          <p className="text-sm font-medium text-[var(--sq-muted)]">Loading your garden…</p>
        </Card>
      ) : habits.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
            <Sprout size={24} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[var(--sq-text)]">Your garden is ready for its first seed</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--sq-muted)]">
            Add a habit and it will become a plant in your grove. Every completed day helps it grow.
          </p>
          <Button className="mt-5" onClick={() => navigate('/habits')}>Create your first habit</Button>
        </Card>
      ) : (
        <IsometricGrove
          habits={habits}
          growthPoints={progress.totalGrowthPoints || 0}
          statusMessage={statusMessage}
          onToggleHabit={handleToggleHabit}
          busyHabitId={busyHabitId}
        />
      )}

      <CustomGarden growthPoints={progress.totalGrowthPoints || 0} />
      <p className="text-sm leading-6 text-[var(--sq-muted)]">
        Your habit grove grows as you complete habits. Your flower garden is yours to arrange, and planted flowers can always be returned to your collection.
      </p>
    </PageLayout>
  );
}
