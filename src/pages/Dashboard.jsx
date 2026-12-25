import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import GardenScene from '../components/GardenScene';
import QuestPanel from '../components/QuestPanel';
import WeeklyActivity from '../components/WeeklyActivity';
import PlantUnlockCard from '../components/PlantUnlockCard';
import { useAuth } from '../context/useAuth';
import {
  INITIAL_HABITS,
  USER_PROFILE,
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

export default function Dashboard() {
  const { onboardedHabits } = useAuth();
  const [habits, setHabits] = useState(() => onboardedHabits || INITIAL_HABITS);
  const [rewards, setRewards] = useState([]);
  const [initialHour] = useState(() => new Date().getHours());
  const timeoutsRef = useRef([]);

  useEffect(() => {
    const timers = timeoutsRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  const earnedToday = habits.reduce(
    (sum, h) => sum + (h.completed ? h.growthPoints : 0),
    0
  );
  const totalGrowthPoints = USER_PROFILE.baseGrowthPoints + earnedToday;

  const greeting = getDashboardGreeting(allCompleted, initialHour);
  const statusMessage = getCompletionStatusMessage(completedCount, totalCount);

  const handleToggleHabit = useCallback((habitId) => {
    setHabits((prev) => {
      const targetIndex = prev.findIndex((h) => h.id === habitId);
      if (targetIndex === -1) return prev;

      const target = prev[targetIndex];
      const nextCompleted = !target.completed;

      if (nextCompleted) {
        const pos = REWARD_POSITIONS[targetIndex % REWARD_POSITIONS.length];
        const rewardId = `${habitId}-${Date.now()}`;
        setRewards((curr) => [
          ...curr,
          { id: rewardId, amount: target.growthPoints, x: pos.x, y: pos.y },
        ]);

        const timerId = setTimeout(() => {
          setRewards((curr) => curr.filter((r) => r.id !== rewardId));
        }, 1100);
        timeoutsRef.current.push(timerId);
      }

      return prev.map((h) =>
        h.id === habitId ? { ...h, completed: nextCompleted } : h
      );
    });
  }, []);

  const handleAddHabit = useCallback(({ title, target }) => {
    setHabits((prev) => [
      ...prev,
      {
        id: `habit-${Date.now()}`,
        title,
        target,
        icon: 'sprout',
        growthPoints: 10,
        completed: false,
      },
    ]);
  }, []);

  return (
    <div className="min-h-screen flex bg-[var(--sq-ivory)] text-[var(--sq-text)] overflow-x-hidden">
      <Sidebar />

      <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-6 pb-24 md:pb-8 overflow-x-hidden">
        <div className="max-w-[1320px] mx-auto">
          <DashboardHeader
            greeting={greeting}
            streakDays={USER_PROFILE.currentStreak}
          />

          {/* Balanced 60% / 40% Desktop Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 items-start">
            {/* Left Column (~60%): Garden + Weekly Activity */}
            <div className="space-y-5 min-w-0">
              <GardenScene
                habits={habits}
                growthPoints={totalGrowthPoints}
                statusMessage={statusMessage}
                rewards={rewards}
                allCompleted={allCompleted}
              />
              <WeeklyActivity />
            </div>

            {/* Right Column (~40%): Today's Quests + Next Plant Unlock */}
            <div className="space-y-5 min-w-0">
              <QuestPanel
                habits={habits}
                onToggleHabit={handleToggleHabit}
                onAddHabit={handleAddHabit}
              />
              <PlantUnlockCard streakDays={USER_PROFILE.currentStreak} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
