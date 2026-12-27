import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Sprout,
  Code2,
  BookOpen,
  Dumbbell,
  Droplets,
  Music,
  Wind,
  Plus,
  Check,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import ProgressBar from '../components/ProgressBar';
import IsometricGrove from '../components/IsometricGrove';
import { useAuth } from '../context/useAuth';

const SUGGESTED_HABITS = [
  {
    id: 'coding',
    title: 'Coding',
    icon: 'code',
    defaultGoal: '30 minutes daily',
    presets: ['15 mins daily', '30 minutes daily', '1 hour daily', '5x / week'],
  },
  {
    id: 'reading',
    title: 'Reading',
    icon: 'book-open',
    defaultGoal: '10 pages daily',
    presets: ['10 pages daily', '20 pages daily', '15 mins daily', 'Daily'],
  },
  {
    id: 'exercise',
    title: 'Exercise',
    icon: 'dumbbell',
    defaultGoal: '20 minutes daily',
    presets: ['20 minutes daily', '30 minutes daily', '4x / week', 'Daily walk'],
  },
  {
    id: 'water',
    title: 'Drinking water',
    icon: 'droplets',
    defaultGoal: '2 litres daily',
    presets: ['2 litres daily', '8 glasses daily', '1.5 litres daily'],
  },
  {
    id: 'guitar',
    title: 'Guitar practice',
    icon: 'music',
    defaultGoal: '15 minutes daily',
    presets: ['15 minutes daily', '30 minutes daily', '3x / week'],
  },
  {
    id: 'meditation',
    title: 'Meditation',
    icon: 'wind',
    defaultGoal: '10 minutes daily',
    presets: ['5 minutes daily', '10 minutes daily', '15 minutes daily'],
  },
];

const ICON_MAP = {
  code: Code2,
  'book-open': BookOpen,
  dumbbell: Dumbbell,
  droplets: Droplets,
  music: Music,
  wind: Wind,
  sprout: Sprout,
};

export default function Onboarding() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user, completeOnboarding } = useAuth();

  const [step, setStep] = useState(1);
  const [name, setName] = useState(user.isAuthenticated ? user.name : '');
  const [nameError, setNameError] = useState('');

  const [selectedHabits, setSelectedHabits] = useState([
    {
      id: 'coding',
      title: 'Coding',
      icon: 'code',
      target: '30 minutes daily',
      presets: SUGGESTED_HABITS[0].presets,
    },
    {
      id: 'water',
      title: 'Drinking water',
      icon: 'droplets',
      target: '2 litres daily',
      presets: SUGGESTED_HABITS[3].presets,
    },
    {
      id: 'reading',
      title: 'Reading',
      icon: 'book-open',
      target: '10 pages daily',
      presets: SUGGESTED_HABITS[1].presets,
    },
  ]);
  const [habitError, setHabitError] = useState('');

  const [customHabitTitle, setCustomHabitTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const toggleSuggestedHabit = (item) => {
    setHabitError('');
    setSelectedHabits((prev) => {
      const exists = prev.some((h) => h.id === item.id);
      if (exists) {
        return prev.filter((h) => h.id !== item.id);
      }
      return [
        ...prev,
        {
          id: item.id,
          title: item.title,
          icon: item.icon,
          target: item.defaultGoal,
          presets: item.presets,
        },
      ];
    });
  };

  const handleAddCustomHabit = (e) => {
    e.preventDefault();
    const trimmed = customHabitTitle.trim();
    if (!trimmed) return;

    setHabitError('');
    setSelectedHabits((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        title: trimmed,
        icon: 'sprout',
        target: 'Daily',
        presets: ['Daily', '15 minutes daily', '30 minutes daily', '5x / week'],
      },
    ]);
    setCustomHabitTitle('');
  };

  const updateHabitGoal = (id, target) => {
    setSelectedHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, target } : h))
    );
  };

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim()) {
        setNameError('Tell us your name so your garden knows who is boss.');
        return;
      }
      setNameError('');
      setStep(2);
      return;
    }

    if (step === 2) {
      if (selectedHabits.length === 0) {
        setHabitError('Pick at least one habit to plant on your island.');
        return;
      }
      setHabitError('');
      setStep(3);
      return;
    }

    if (step === 3) {
      setStep(4);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const handleFinish = async () => {
    setSaveError('');
    setIsSaving(true);
    try {
      const formattedHabits = selectedHabits.map((h, idx) => ({
        id: `habit-${h.id}-${idx}`,
        title: h.title,
        target: h.target.trim() || 'Daily',
        icon: h.icon,
        growthPoints: 10,
        completed: false,
      }));

      await completeOnboarding({
        name: name.trim(),
        habits: formattedHabits,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setSaveError(err.message || 'Could not save your profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const previewHabits = selectedHabits.map((h) => ({
    id: h.id,
    title: h.title,
    target: h.target,
    icon: h.icon,
    growthPoints: 10,
    completed: false,
  }));

  return (
    <div className="min-h-screen bg-[var(--sq-ivory)] text-[var(--sq-text)] py-8 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="w-full max-w-[760px] mx-auto">
        {/* Top Brand + Step Progress */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[var(--sq-burgundy)] flex items-center justify-center shadow-xs">
              <Sprout className="w-5 h-5 text-[var(--sq-gold)]" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-[var(--sq-burgundy)] block leading-none">
                SproutQuest
              </span>
              <span className="text-[11px] font-medium text-[var(--sq-text-muted)]">
                Garden Setup
              </span>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-[var(--sq-cream)] border border-[var(--sq-border)] font-semibold text-xs text-[var(--sq-burgundy)]">
            Step {step} of 4
          </span>
        </div>

        <div className="mb-6">
          <ProgressBar
            value={step}
            max={4}
            variant="rose"
            height="sm"
            label="Onboarding progress"
          />
        </div>

        {/* Main Card */}
        <div className="rounded-[28px] bg-[var(--sq-cream)] border border-[var(--sq-border)] p-6 sm:p-8 shadow-[var(--sq-shadow-card)]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/45 text-[var(--sq-burgundy)] font-semibold text-xs mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--sq-gold)]" />
                    <span>Welcome to SproutQuest</span>
                  </span>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--sq-burgundy)] tracking-tight">
                    First things first—what should we call you?
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--sq-text-muted)] font-medium mt-1.5">
                    Every floating island needs a keeper. Let&apos;s personalize your garden.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="onboarding-name"
                    className="block font-semibold text-sm text-[var(--sq-burgundy)] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="onboarding-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="e.g., Alex"
                    maxLength={40}
                    autoFocus
                    className={`w-full px-4 py-3 rounded-2xl bg-[var(--sq-ivory)]/75 border text-base text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/60 focus:outline-none focus:bg-[var(--sq-cream)] ${
                      nameError
                        ? 'border-[var(--sq-error)] focus:border-[var(--sq-error)]'
                        : 'border-[var(--sq-border)] focus:border-[var(--sq-burgundy)]'
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1.5 text-xs font-medium text-[var(--sq-error)]" role="alert">
                      {nameError}
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                <div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--sq-burgundy)] tracking-tight">
                    Pick the habits you want to grow, {name.trim() || 'friend'}.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--sq-text-muted)] font-medium mt-1">
                    Each habit becomes a living plant on your island. Choose as many as you like.
                  </p>
                </div>

                {/* Suggested Habits Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SUGGESTED_HABITS.map((item) => {
                    const Icon = ICON_MAP[item.icon] || Sprout;
                    const isSelected = selectedHabits.some((h) => h.id === item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleSuggestedHabit(item)}
                        aria-pressed={isSelected}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--sq-blush)]/35 border-[var(--sq-burgundy)] shadow-xs'
                            : 'bg-[var(--sq-ivory)]/60 border-[var(--sq-border)] hover:border-[var(--sq-dusty-rose)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[var(--sq-burgundy)] text-[var(--sq-ivory)]'
                                : 'bg-[var(--sq-cream)] text-[var(--sq-terracotta)] border border-[var(--sq-border)]'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[var(--sq-burgundy)] truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-[var(--sq-text-muted)] truncate">
                              {item.defaultGoal}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${
                            isSelected
                              ? 'bg-[var(--sq-burgundy)] border-[var(--sq-burgundy)] text-[var(--sq-ivory)]'
                              : 'bg-[var(--sq-cream)] border-[var(--sq-border-strong)]'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Habits added */}
                {selectedHabits.some((h) => h.id.startsWith('custom-')) && (
                  <div className="flex flex-wrap gap-2">
                    {selectedHabits
                      .filter((h) => h.id.startsWith('custom-'))
                      .map((custom) => (
                        <button
                          key={custom.id}
                          type="button"
                          onClick={() =>
                            setSelectedHabits((prev) =>
                              prev.filter((h) => h.id !== custom.id)
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--sq-blush)]/40 border border-[var(--sq-dusty-rose)] text-xs font-semibold text-[var(--sq-burgundy)] cursor-pointer"
                          title="Click to remove"
                        >
                          <Sprout className="w-3.5 h-3.5" />
                          <span>{custom.title}</span>
                          <span className="text-[var(--sq-text-muted)] ml-1">×</span>
                        </button>
                      ))}
                  </div>
                )}

                {/* Add Custom Habit */}
                <form
                  onSubmit={handleAddCustomHabit}
                  className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[var(--sq-border)]"
                >
                  <input
                    type="text"
                    value={customHabitTitle}
                    onChange={(e) => setCustomHabitTitle(e.target.value)}
                    placeholder="Add a custom habit (e.g., Journaling)"
                    maxLength={40}
                    className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[var(--sq-ivory)]/75 border border-[var(--sq-border)] text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/60 focus:outline-none focus:border-[var(--sq-burgundy)] focus:bg-[var(--sq-cream)]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--sq-wine)] hover:bg-[var(--sq-burgundy)] text-[var(--sq-ivory)] font-semibold text-sm transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Custom Habit</span>
                  </button>
                </form>

                {habitError && (
                  <p className="text-xs font-medium text-[var(--sq-error)]" role="alert">
                    {habitError}
                  </p>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                <div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--sq-burgundy)] tracking-tight">
                    Set your daily goals.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--sq-text-muted)] font-medium mt-1">
                    Keep it realistic—small consistent wins grow the biggest blooms.
                  </p>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {selectedHabits.map((habit) => {
                    const Icon = ICON_MAP[habit.icon] || Sprout;
                    return (
                      <div
                        key={habit.id}
                        className="p-4 rounded-2xl bg-[var(--sq-ivory)]/75 border border-[var(--sq-border)] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] flex items-center justify-center text-[var(--sq-burgundy)]">
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="font-semibold text-sm text-[var(--sq-burgundy)]">
                              {habit.title}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {habit.presets.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => updateHabitGoal(habit.id, preset)}
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                habit.target === preset
                                  ? 'bg-[var(--sq-burgundy)] border-[var(--sq-burgundy)] text-[var(--sq-ivory)]'
                                  : 'bg-[var(--sq-cream)] border-[var(--sq-border)] text-[var(--sq-text-muted)] hover:border-[var(--sq-dusty-rose)]'
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          value={habit.target}
                          onChange={(e) => updateHabitGoal(habit.id, e.target.value)}
                          placeholder="Or type your own goal..."
                          maxLength={36}
                          aria-label={`Goal for ${habit.title}`}
                          className="w-full px-3 py-2 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-xs sm:text-sm text-[var(--sq-text)] focus:outline-none focus:border-[var(--sq-burgundy)]"
                        />
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step-4"
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sq-gold-soft)] border border-[var(--sq-gold)]/55 text-[var(--sq-burgundy)] font-bold text-xs mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--sq-gold)]" />
                    <span>Island Ready</span>
                  </span>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--sq-burgundy)] tracking-tight">
                    Lookin&apos; good, {name.trim() || 'gardener'}.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--sq-text-muted)] font-medium mt-1">
                    Here&apos;s a preview of your floating island and your {selectedHabits.length} daily quests.
                  </p>
                </div>

                {/* Garden Preview */}
                <IsometricGrove
                  habits={previewHabits}
                  growthPoints={240}
                  statusMessage="Your sprouts are ready!"
                  allCompleted={false}
                />

                {/* Selected Habits Summary */}
                <div className="flex flex-wrap gap-2">
                  {selectedHabits.map((habit) => {
                    const Icon = ICON_MAP[habit.icon] || Sprout;
                    return (
                      <div
                        key={habit.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[var(--sq-blush)]/35 border border-[var(--sq-dusty-rose)]/60 text-xs font-semibold text-[var(--sq-burgundy)]"
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{habit.title}</span>
                        <span className="text-[var(--sq-text-muted)] font-medium">
                          · {habit.target}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {saveError && (
            <p className="mt-4 text-xs sm:text-sm font-medium text-[var(--sq-error)]" role="alert">
              {saveError}
            </p>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-8 pt-5 border-t border-[var(--sq-border)] flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[var(--sq-beige)]/70 hover:bg-[var(--sq-beige)] disabled:opacity-60 text-[var(--sq-burgundy)] font-semibold text-sm transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] text-[var(--sq-ivory)] font-semibold text-sm transition-colors shadow-xs cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] disabled:opacity-65 disabled:cursor-not-allowed text-[var(--sq-ivory)] font-semibold text-sm sm:text-base transition-colors shadow-sm cursor-pointer"
              >
                <span>{isSaving ? 'Saving your garden...' : 'Enter My Garden'}</span>
                {!isSaving && <Sparkles className="w-4 h-4 text-[var(--sq-gold)]" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
