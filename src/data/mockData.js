/**
 * Temporary Phase 1 mock data for SproutQuest.
 * Habit and progress values are loaded from the API; these exports remain for
 * legacy UI helpers and the existing next-plant preview.
 */

export const INITIAL_HABITS = [
  {
    id: 'habit-coding',
    title: 'Coding practice',
    target: '30 minutes',
    icon: 'code',
    growthPoints: 10,
    completed: false,
  },
  {
    id: 'habit-water',
    title: 'Drink water',
    target: '2 litres',
    icon: 'droplets',
    growthPoints: 10,
    completed: true,
  },
  {
    id: 'habit-workout',
    title: 'Workout',
    target: '20 minutes',
    icon: 'dumbbell',
    growthPoints: 10,
    completed: false,
  },
  {
    id: 'habit-guitar',
    title: 'Guitar practice',
    target: '15 minutes',
    icon: 'music',
    growthPoints: 10,
    completed: false,
  },
  {
    id: 'habit-reading',
    title: 'Reading',
    target: '10 pages',
    icon: 'book-open',
    growthPoints: 10,
    completed: false,
  },
];

export const WEEKLY_ACTIVITY = [
  { day: 'Mon', completed: 5, total: 5, isToday: false },
  { day: 'Tue', completed: 4, total: 5, isToday: false },
  { day: 'Wed', completed: 5, total: 5, isToday: false },
  { day: 'Thu', completed: 3, total: 5, isToday: false },
  { day: 'Fri', completed: 4, total: 5, isToday: true },
  { day: 'Sat', completed: 0, total: 5, isToday: false },
  { day: 'Sun', completed: 0, total: 5, isToday: false },
];

export const NEXT_PLANT_UNLOCK = {
  id: 'cherry-blossom',
  name: 'Cherry Blossom',
  badgeText: 'New plant just dropped!',
  requirementText: 'Unlock at a 14-day streak',
  currentStreak: 9,
  targetStreak: 14,
};

export const USER_PROFILE = {
  name: 'Alex',
  title: 'Level 7 Gardener',
  initials: 'AX',
  baseGrowthPoints: 240,
  currentStreak: 9,
};

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/', available: true },
  { id: 'garden', label: 'My Garden', path: '/garden', available: true },
  { id: 'habits', label: 'My Habits', path: '/habits', available: false },
  { id: 'collection', label: 'Plant Collection', path: '/collection', available: false },
  { id: 'analytics', label: 'Analytics', path: '/analytics', available: false },
  { id: 'achievements', label: 'Achievements', path: '/achievements', available: false },
  { id: 'settings', label: 'Settings', path: '/settings', available: false },
];

/**
 * Returns a stable greeting based on time of day and completion state.
 * Never randomized per render.
 */
export function getDashboardGreeting(allCompleted, hour = new Date().getHours()) {
  if (allCompleted) {
    return {
      title: 'Bro actually did it.',
      subtitle: 'Certified garden legend. Every sprout is thriving today.',
    };
  }

  if (hour < 12) {
    return {
      title: "Let's get to workk, boyyy!",
      subtitle: "Your garden ain't gonna grow itself.",
    };
  }

  if (hour < 17) {
    return {
      title: 'Time to lock in.',
      subtitle: "Your garden ain't gonna grow itself.",
    };
  }

  return {
    title: "We're so back.",
    subtitle: 'Finish today’s quests before the garden turns in.',
  };
}

/**
 * Returns a deterministic, playful status message based on completed count.
 */
export function getCompletionStatusMessage(completedCount, totalCount) {
  if (totalCount === 0) return 'Add a quest to plant your first sprout.';
  if (completedCount === 0) return "Zero sprouts watered yet. Let's fix that.";
  if (completedCount === totalCount) return 'Bro actually did it.';
  if (completedCount === 1) return "Okayyy, you're cooking.";
  if (completedCount === 2) return 'Small habits. Big blooms.';
  if (completedCount === 3) return "We're so back. Keep the momentum!";
  return 'One step away from full bloom.';
}
