import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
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
  getDashboardGreeting,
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
  const [initialHour] = useState(() => new Date().getHours());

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

  const greeting = getDashboardGreeting(allCompleted, initialHour);
  const statusMessage = getCompletionStatusMessage(completedCount, totalCount);

  return (
    <div className="relative sq-page-backdrop min-h-screen flex overflow-x-hidden text-[var(--sq-text)]">
      <Sidebar />

      <main className="relative isolate flex-1 min-w-0 overflow-x-hidden px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 md:pb-8">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true"><svg viewBox="0 0 1200 900" preserveAspectRatio="none" className="h-full w-full opacity-[.18]"><path d="M0 0C80 110 28 190 110 245S170 355 105 430M1200 0C1110 120 1170 190 1090 255S1030 355 1100 430" fill="none" stroke="var(--sq-accent)" strokeWidth="5"/><g fill="var(--sq-accent)"><path d="M55 150q-48-50-54-9q24 35 54 9M104 245q47-48 55-8q-24 35-55 8M1140 160q48-50 54-9q-24 35-54 9M1090 250q-47-48-55-8q24 35 55 8"/></g></svg></div>
        <div className="relative z-10 mx-auto max-w-[1380px]">
          <DashboardHeader
            greeting={greeting}
            streakDays={progress.currentStreak}
            coinBalance={coinBalance}
          />

          <section aria-label="Your woodland at a glance" className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="sq-stat-card relative overflow-hidden rounded-[20px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_10px_28px_-24px_rgba(24,61,48,.4)]">
              <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--sq-muted)]">Today's progress</p>
              <div className="mt-2 flex items-end justify-between gap-2"><p className="font-display text-3xl font-semibold text-[var(--sq-text)]">{completedCount}<span className="text-base text-[var(--sq-accent)]">/{totalCount}</span></p><span className="text-xs font-bold text-[var(--sq-accent)]">{totalCount ? Math.round(completedCount / totalCount * 100) : 0}%</span></div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]"><div className="h-full rounded-full bg-[var(--sq-accent)] transition-all" style={{width: `${totalCount ? completedCount / totalCount * 100 : 0}%`}}/></div>
            </div>
            <div className="sq-stat-card rounded-[20px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_10px_28px_-24px_rgba(24,61,48,.4)]"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--sq-muted)]">Growth gathered</p><p className="mt-2 font-display text-3xl font-semibold text-[var(--sq-text)]">{progress.totalGrowthPoints.toLocaleString()}</p><p className="mt-1 text-[11px] text-[var(--sq-muted)]">Your effort taking root</p></div>
            <div className="rounded-[20px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_10px_28px_-24px_rgba(24,61,48,.4)]"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--sq-muted)]">Current streak</p><p className="mt-2 font-display text-3xl font-semibold text-[var(--sq-text)]">{progress.currentStreak}<span className="ml-1 text-sm font-sans font-semibold text-[var(--sq-muted)]">days</span></p><p className="mt-1 text-[11px] text-[var(--sq-muted)]">Keep the rhythm growing</p></div>
            <div className="sq-stat-card sq-stat-card-gold rounded-[20px] border border-[var(--sq-coins)]/45 bg-[var(--sq-surface-subtle)] p-4 shadow-[0_10px_28px_-24px_rgba(24,61,48,.4)]"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--sq-muted)]">Woodland coins</p><p className="mt-2 font-display text-3xl font-semibold text-[var(--sq-muted)]">{coinBalance.toLocaleString()}</p><p className="mt-1 text-[11px] text-[var(--sq-muted)]">Ready for your next reward</p></div>
          </section>

          {/* Optional non-destructive import banner for legacy localStorage habits */}
          {!isLoading && unimportedLegacyHabits.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/55 text-xs sm:text-sm text-[var(--sq-burgundy)]">
              <span className="font-medium">
                Found <strong>{unimportedLegacyHabits.length}</strong> saved
                local habit(s) from an earlier session. Import them into your
                account?
              </span>
              <button
                type="button"
                onClick={handleImportLegacy}
                disabled={isImportingLegacy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] disabled:opacity-60 text-[var(--sq-ivory)] font-semibold text-xs cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {isImportingLegacy ? 'Importing...' : 'Import to Account'}
                </span>
              </button>
            </div>
          )}

          {legacyImportMsg && (
            <div className="mb-4 px-4 py-2.5 rounded-2xl bg-[var(--sq-blush)]/35 border border-[var(--sq-dusty-rose)] text-xs sm:text-sm font-semibold text-[var(--sq-burgundy)]">
              {legacyImportMsg}
            </div>
          )}

          {/* Balanced 60% / 40% Desktop Grid */}
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.15fr_.9fr] xl:gap-6">
            {/* Left Column (~60%): Garden + Weekly Activity */}
            <div className="min-w-0 space-y-5">
              <IsometricGrove
                habits={habits}
                growthPoints={progress.totalGrowthPoints}
                statusMessage={statusMessage}
                rewards={rewards}
                allCompleted={allCompleted}
                onToggleHabit={handleToggleHabit}
                busyHabitId={busyHabitId}
              />
              <WeeklyActivity weeklyActivity={progress.weeklyActivity} />
            </div>

            {/* Right Column (~40%): Today's Quests + Next Plant Unlock */}
            <div className="space-y-5 min-w-0">
              <QuestPanel
                habits={habits}
                isLoading={isLoading}
                error={error}
                busyHabitId={busyHabitId}
                onToggleHabit={handleToggleHabit}
                onAddHabit={handleAddHabit}
                onEditHabit={handleEditHabit}
                onDeleteHabit={handleDeleteHabit}
              />
              <TodoCoinPanel onBalanceChange={setCoinBalance} />
              <PlantUnlockCard streakDays={progress.currentStreak} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
