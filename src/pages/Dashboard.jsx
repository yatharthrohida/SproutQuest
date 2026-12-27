import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Coins, Flame, Upload } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import IsometricGrove from '../components/IsometricGrove';
import QuestPanel from '../components/QuestPanel';
import WeeklyActivity from '../components/WeeklyActivity';
import PlantUnlockCard from '../components/PlantUnlockCard';
import TodoCoinPanel from '../components/TodoCoinPanel';
import { useAuth } from '../context/useAuth';
import { getLocalDateString, habitsApi, walletApi } from '../services/api';
import { getMillisecondsUntilNextLocalMidnight } from '../utils/localDate';
import {
  getCompletionStatusMessage,
} from '../data/mockData';

const REWARD_POSITIONS = [
  { x: 36, y: 58 },
  { x: 64, y: 52 },
  { x: 48, y: 66 },
  { x: 56, y: 58 },
  { x: 42, y: 48 },
];

const REFRESH_AFTER_MUTATION_ERROR =
  'Your change was saved, but the dashboard could not refresh. Please reload.';

function getLegacyHabitsForUser(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`sproutquest_habits_temp_${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const { user } = useAuth();
  const [todayDate, setTodayDate] = useState(() => getLocalDateString());

  const [habits, setHabits] = useState([]);
  const [coinBalance, setCoinBalance] = useState(0);
  const [progress, setProgress] = useState({
    totalGrowthPoints: 0,
    currentStreak: 0,
    weeklyActivity: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyHabitId, setBusyHabitId] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [legacyImportMsg, setLegacyImportMsg] = useState('');
  const [isImportingLegacy, setIsImportingLegacy] = useState(false);

  const timeoutsRef = useRef([]);

  // Keep the dashboard date aligned with the browser timezone when midnight
  // passes, including when the browser throttles timers in a background tab.
  useEffect(() => {
    let midnightTimer;
    const syncTodayDate = () => {
      clearTimeout(midnightTimer);
      const currentDate = getLocalDateString();
      setTodayDate((previousDate) =>
        previousDate === currentDate ? previousDate : currentDate
      );
      midnightTimer = setTimeout(
        syncTodayDate,
        getMillisecondsUntilNextLocalMidnight()
      );
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncTodayDate();
    };

    syncTodayDate();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const timers = timeoutsRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const refreshDashboard = useCallback(async () => {
    try {
      const [habitsRes, progressRes, walletRes] = await Promise.all([
        habitsApi.list(todayDate),
        habitsApi.getProgress(todayDate),
        walletApi.get(),
      ]);
      setCoinBalance(walletRes.balance || 0);
      setHabits(habitsRes.habits || []);
      if (progressRes.progress) {
        setProgress({
          totalGrowthPoints: progressRes.progress.totalGrowthPoints || 0,
          currentStreak: progressRes.progress.currentStreak || 0,
          weeklyActivity: progressRes.progress.weeklyActivity || [],
        });
      }
      setError('');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err };
    } finally {
      setIsLoading(false);
    }
  }, [todayDate]);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [habitsRes, progressRes, walletRes] = await Promise.all([
          habitsApi.list(todayDate),
          habitsApi.getProgress(todayDate),
          walletApi.get(),
        ]);
        if (!active) return;
        setHabits(habitsRes.habits || []);
        setCoinBalance(walletRes.balance || 0);
        if (progressRes.progress) {
          setProgress({
            totalGrowthPoints: progressRes.progress.totalGrowthPoints || 0,
            currentStreak: progressRes.progress.currentStreak || 0,
            weeklyActivity: progressRes.progress.weeklyActivity || [],
          });
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Could not load your habits from the server.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [todayDate]);

  // Detect any unimported habits from the legacy localStorage cache (never auto-deletes)
  const legacyHabits = getLegacyHabitsForUser(user.id);
  const unimportedLegacyHabits = legacyHabits.filter((lh) => {
    const title = String(lh.title || lh.name || '').trim().toLowerCase();
    return title && !habits.some((h) => h.title.trim().toLowerCase() === title);
  });

  const handleImportLegacy = async () => {
    if (unimportedLegacyHabits.length === 0) return;
    setIsImportingLegacy(true);
    setError('');
    setLegacyImportMsg('');
    try {
      const result = await habitsApi.importHabits(
        unimportedLegacyHabits.map((h) => ({
          title: h.title || h.name,
          icon: h.icon || 'sprout',
          target: h.target || 'Daily',
          frequency: 'daily',
          growthPoints: 10,
        }))
      );
      setLegacyImportMsg(
        `Imported ${result.created.length} saved habit(s) into your account.`
      );
      const refreshResult = await refreshDashboard();
      if (!refreshResult.ok) {
        setError(REFRESH_AFTER_MUTATION_ERROR);
      }
    } catch (err) {
      setError(err.message || 'Could not import saved habits.');
    } finally {
      setIsImportingLegacy(false);
    }
  };

  const triggerRewardAnimation = useCallback((habitId, amount, index) => {
    const pos = REWARD_POSITIONS[index % REWARD_POSITIONS.length];
    const rewardId = `${habitId}-${Date.now()}`;
    setRewards((curr) => [...curr, { id: rewardId, amount, x: pos.x, y: pos.y }]);

    const timerId = setTimeout(() => {
      setRewards((curr) => curr.filter((r) => r.id !== rewardId));
    }, 1100);
    timeoutsRef.current.push(timerId);
  }, []);

  const handleToggleHabit = useCallback(
    async (habitId) => {
      const targetIndex = habits.findIndex((h) => h.id === habitId);
      if (targetIndex === -1) return;
      const target = habits[targetIndex];
      const actionDate = getLocalDateString();
      if (actionDate !== todayDate) {
        setTodayDate(actionDate);
        return;
      }

      setBusyHabitId(habitId);
      setError('');
      let mutated = false;
      let coinLimitReached = false;
      try {
        if (!target.completed) {
          const result = await habitsApi.complete(habitId, actionDate);
          mutated = true;
          if (!result.alreadyCompleted && result.growthPointsAwarded > 0) {
            triggerRewardAnimation(habitId, result.growthPointsAwarded, targetIndex);
          }
          if (!result.alreadyCompleted && result.coinLimitReached) {
            coinLimitReached = true;
          }
        } else {
          await habitsApi.undoCompletion(habitId, actionDate);
          mutated = true;
        }
      } catch (err) {
        setError(err.message || 'Could not update habit completion.');
      }

      try {
        if (mutated) {
          const refreshResult = await refreshDashboard();
          if (!refreshResult.ok) {
            setError(REFRESH_AFTER_MUTATION_ERROR);
          } else if (coinLimitReached) {
            setError('Daily coin limit reached');
          }
        }
      } finally {
        setBusyHabitId(null);
      }
    },
    [habits, refreshDashboard, todayDate, triggerRewardAnimation]
  );

  const handleAddHabit = useCallback(
    async ({ title, target }) => {
      setError('');
      try {
        await habitsApi.create({
          title,
          target,
          icon: 'sprout',
          frequency: 'daily',
          growthPoints: 10,
        });
      } catch (err) {
        const message = err.message || 'Could not create habit.';
        setError(message);
        throw err;
      }

      const refreshResult = await refreshDashboard();
      if (!refreshResult.ok) {
        setError(REFRESH_AFTER_MUTATION_ERROR);
      }
    },
    [refreshDashboard]
  );

  const handleEditHabit = useCallback(
    async (habitId, updates) => {
      setBusyHabitId(habitId);
      setError('');
      try {
        try {
          await habitsApi.update(habitId, updates);
        } catch (err) {
          const message = err.message || 'Could not update habit.';
          setError(message);
          throw err;
        }

        const refreshResult = await refreshDashboard();
        if (!refreshResult.ok) {
          setError(REFRESH_AFTER_MUTATION_ERROR);
        }
      } finally {
        setBusyHabitId(null);
      }
    },
    [refreshDashboard]
  );

  const handleDeleteHabit = useCallback(
    async (habitId) => {
      setBusyHabitId(habitId);
      setError('');
      let mutated = false;
      try {
        await habitsApi.remove(habitId);
        mutated = true;
      } catch (err) {
        setError(err.message || 'Could not delete habit.');
      }

      try {
        if (mutated) {
          const refreshResult = await refreshDashboard();
          if (!refreshResult.ok) {
            setError(REFRESH_AFTER_MUTATION_ERROR);
          }
        }
      } finally {
        setBusyHabitId(null);
      }
    },
    [refreshDashboard]
  );

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  const statusMessage = getCompletionStatusMessage(completedCount, totalCount);

  return (
    <div className="relative sq-page-backdrop min-h-screen flex overflow-x-hidden text-[var(--sq-text)]">
      <Sidebar />
      <main className="relative flex-1 min-w-0 overflow-x-hidden px-3 py-3 pb-24 sm:px-5 sm:py-4 md:pb-8 lg:px-6">
        <div className="mx-auto max-w-[1440px]">
          <header className="mb-3 flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] px-3 py-2.5 shadow-[var(--sq-shadow-soft)] sm:px-4">
            <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[var(--sq-text)]">
              <CalendarDays size={17} className="shrink-0 text-[var(--sq-accent)]" />
              <time dateTime={todayDate}>{new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(todayDate + 'T12:00:00'))}</time>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-2.5 text-sm font-semibold text-[var(--sq-text)]" aria-label={progress.currentStreak + ' day streak'}>
                <Flame size={16} className="text-[var(--sq-accent)]" />
                <span>{progress.currentStreak}</span><span className="text-[var(--sq-muted)]">day streak</span>
              </div>
              <div className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-2.5 text-sm font-semibold text-[var(--sq-coins)]" aria-label={coinBalance + ' coins'}>
                <Coins size={16} /><span>{coinBalance.toLocaleString()}</span>
              </div>
            </div>
          </header>

          {!isLoading && unimportedLegacyHabits.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--sq-coins)]/40 bg-[var(--sq-gold-soft)] px-3 py-2.5 text-sm text-[var(--sq-text)]">
              <span>Found <strong>{unimportedLegacyHabits.length}</strong> saved habit(s) from an earlier session. Import them?</span>
              <button type="button" onClick={handleImportLegacy} disabled={isImportingLegacy} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--sq-accent)] px-3 text-sm font-semibold text-[var(--sq-accent-contrast)] disabled:opacity-60">
                <Upload size={15} />{isImportingLegacy ? 'Importing…' : 'Import habits'}
              </button>
            </div>
          )}
          {legacyImportMsg && <p role="status" className="mb-3 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface)] px-3 py-2 text-sm text-[var(--sq-text)]">{legacyImportMsg}</p>}

          <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,.85fr)] lg:gap-4 xl:gap-5">
            <div className="min-w-0 space-y-3">
              <QuestPanel habits={habits} isLoading={isLoading} error={error} busyHabitId={busyHabitId} onToggleHabit={handleToggleHabit} onAddHabit={handleAddHabit} onEditHabit={handleEditHabit} onDeleteHabit={handleDeleteHabit} />
              <TodoCoinPanel onBalanceChange={setCoinBalance} />
            </div>
            <div className="min-w-0 space-y-3">
              <div className="sq-dashboard-garden">
                <IsometricGrove habits={habits} growthPoints={progress.totalGrowthPoints} statusMessage={statusMessage} rewards={rewards} allCompleted={allCompleted} onToggleHabit={handleToggleHabit} busyHabitId={busyHabitId} compact />
              </div>
              <WeeklyActivity weeklyActivity={progress.weeklyActivity} />
              <PlantUnlockCard streakDays={progress.currentStreak} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
