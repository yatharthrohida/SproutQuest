import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Sprout, Code2, BookOpen, Dumbbell, Droplets, Music, Wind,
  Plus, Check, ArrowLeft, ArrowRight,
} from 'lucide-react';
import ProgressBar from '../components/ProgressBar';
import IsometricGrove from '../components/IsometricGrove';
import BrandMark from '../components/BrandMark';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/useAuth';

const SUGGESTED_HABITS = [
  { id: 'coding', title: 'Coding', icon: 'code', defaultGoal: '30 minutes daily', presets: ['15 mins daily', '30 minutes daily', '1 hour daily', '5x / week'] },
  { id: 'reading', title: 'Reading', icon: 'book-open', defaultGoal: '10 pages daily', presets: ['10 pages daily', '20 pages daily', '15 mins daily', 'Daily'] },
  { id: 'exercise', title: 'Exercise', icon: 'dumbbell', defaultGoal: '20 minutes daily', presets: ['20 minutes daily', '30 minutes daily', '4x / week', 'Daily walk'] },
  { id: 'water', title: 'Drinking water', icon: 'droplets', defaultGoal: '2 litres daily', presets: ['2 litres daily', '8 glasses daily', '1.5 litres daily'] },
  { id: 'guitar', title: 'Guitar practice', icon: 'music', defaultGoal: '15 minutes daily', presets: ['15 minutes daily', '30 minutes daily', '3x / week'] },
  { id: 'meditation', title: 'Meditation', icon: 'wind', defaultGoal: '10 minutes daily', presets: ['5 minutes daily', '10 minutes daily', '15 minutes daily'] },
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
    { id: 'coding', title: 'Coding', icon: 'code', target: '30 minutes daily', presets: SUGGESTED_HABITS[0].presets },
    { id: 'water', title: 'Drinking water', icon: 'droplets', target: '2 litres daily', presets: SUGGESTED_HABITS[3].presets },
    { id: 'reading', title: 'Reading', icon: 'book-open', target: '10 pages daily', presets: SUGGESTED_HABITS[1].presets },
  ]);
  const [habitError, setHabitError] = useState('');
  const [customHabitTitle, setCustomHabitTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const toggleSuggestedHabit = (item) => {
    setHabitError('');
    setSelectedHabits((prev) => {
      const exists = prev.some((habit) => habit.id === item.id);
      if (exists) return prev.filter((habit) => habit.id !== item.id);
      return [...prev, {
        id: item.id,
        title: item.title,
        icon: item.icon,
        target: item.defaultGoal,
        presets: item.presets,
      }];
    });
  };

  const handleAddCustomHabit = (event) => {
    event.preventDefault();
    const trimmed = customHabitTitle.trim();
    if (!trimmed) return;

    setHabitError('');
    setSelectedHabits((prev) => [...prev, {
      id: 'custom-' + Date.now(),
      title: trimmed,
      icon: 'sprout',
      target: 'Daily',
      presets: ['Daily', '15 minutes daily', '30 minutes daily', '5x / week'],
    }]);
    setCustomHabitTitle('');
  };

  const updateHabitGoal = (id, target) => {
    setSelectedHabits((prev) => prev.map((habit) => (
      habit.id === id ? { ...habit, target } : habit
    )));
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

    if (step === 3) setStep(4);
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const handleFinish = async () => {
    setSaveError('');
    setIsSaving(true);
    try {
      const formattedHabits = selectedHabits.map((habit, index) => ({
        id: 'habit-' + habit.id + '-' + index,
        title: habit.title,
        target: habit.target.trim() || 'Daily',
        icon: habit.icon,
        growthPoints: 10,
        completed: false,
      }));

      await completeOnboarding({ name: name.trim(), habits: formattedHabits });
      navigate('/', { replace: true });
    } catch (err) {
      setSaveError(err.message || 'Could not save your profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const previewHabits = selectedHabits.map((habit) => ({
    id: habit.id,
    title: habit.title,
    target: habit.target,
    icon: habit.icon,
    growthPoints: 10,
    completed: false,
  }));

  const motionProps = {
    initial: prefersReducedMotion ? false : { opacity: 0, x: 10 },
    animate: { opacity: 1, x: 0 },
    exit: prefersReducedMotion ? undefined : { opacity: 0, x: -10 },
    transition: { duration: prefersReducedMotion ? 0 : 0.18 },
    className: 'space-y-5',
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--sq-bg)] px-4 py-8 text-[var(--sq-text)] sm:px-6">
      <div className="mx-auto w-full max-w-[760px]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <span className="block font-display text-lg font-bold leading-tight text-[var(--sq-text)]">SproutQuest</span>
              <span className="text-sm text-[var(--sq-muted)]">Garden setup</span>
            </div>
          </div>
          <span className="rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface)] px-3 py-2 text-sm font-semibold text-[var(--sq-text)]">
            Step {step} of 4
          </span>
        </div>

        <div className="mb-5" aria-label="Onboarding progress">
          <ProgressBar value={step} max={4} variant="rose" height="sm" label="Onboarding progress" />
        </div>

        <Card padding="lg" className="sm:p-7">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step-1" {...motionProps}>
                <PageHeader
                  eyebrow="Welcome to SproutQuest"
                  title="What should we call you?"
                  description="Every garden needs a keeper. Add your name to personalize your space."
                />
                <Input
                  id="onboarding-name"
                  label="Your name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Your name"
                  maxLength={40}
                  autoFocus
                  error={nameError}
                />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step-2" {...motionProps}>
                <PageHeader
                  eyebrow="Choose your habits"
                  title={'What would you like to grow, ' + (name.trim() || 'friend') + '?'}
                  description="Choose a few habits to start with. You can change them any time."
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SUGGESTED_HABITS.map((item) => {
                    const Icon = ICON_MAP[item.icon] || Sprout;
                    const isSelected = selectedHabits.some((habit) => habit.id === item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleSuggestedHabit(item)}
                        aria-pressed={isSelected}
                        className={[
                          'flex min-h-[76px] items-center justify-between gap-3 rounded-xl border p-3.5 text-left',
                          'transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]',
                          isSelected
                            ? 'border-[var(--sq-accent)] bg-[var(--sq-surface-subtle)]'
                            : 'border-[var(--sq-border)] bg-[var(--sq-surface)] hover:border-[var(--sq-accent)]',
                        ].join(' ')}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={[
                            'grid h-10 w-10 shrink-0 place-items-center rounded-lg',
                            isSelected
                              ? 'bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)]'
                              : 'bg-[var(--sq-surface-subtle)] text-[var(--sq-muted)]',
                          ].join(' ')}>
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[var(--sq-text)]">{item.title}</span>
                            <span className="block truncate text-sm text-[var(--sq-muted)]">{item.defaultGoal}</span>
                          </span>
                        </div>
                        <span className={[
                          'grid h-6 w-6 shrink-0 place-items-center rounded-full border',
                          isSelected
                            ? 'border-[var(--sq-accent)] bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)]'
                            : 'border-[var(--sq-border-strong)] text-transparent',
                        ].join(' ')}>
                          {isSelected && <Check className="h-4 w-4" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedHabits.some((habit) => habit.id.startsWith('custom-')) && (
                  <div className="flex flex-wrap gap-2">
                    {selectedHabits.filter((habit) => habit.id.startsWith('custom-')).map((custom) => (
                      <button
                        key={custom.id}
                        type="button"
                        onClick={() => setSelectedHabits((prev) => prev.filter((habit) => habit.id !== custom.id))}
                        aria-label={'Remove custom habit ' + custom.title}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-3 text-sm font-medium text-[var(--sq-text)] hover:border-[var(--sq-error)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
                      >
                        <Sprout className="h-4 w-4 text-[var(--sq-accent)]" aria-hidden="true" />
                        <span>{custom.title}</span>
                        <span aria-hidden="true" className="text-[var(--sq-muted)]">×</span>
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddCustomHabit} className="flex flex-col gap-2 border-t border-[var(--sq-border)] pt-4 sm:flex-row">
                  <Input
                    wrapperClassName="min-w-0 flex-1"
                    value={customHabitTitle}
                    onChange={(event) => setCustomHabitTitle(event.target.value)}
                    placeholder="Add a custom habit"
                    aria-label="Custom habit name"
                    maxLength={40}
                  />
                  <Button type="submit" variant="secondary" className="shrink-0">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add habit
                  </Button>
                </form>

                {selectedHabits.length === 0 && (
                  <p className="rounded-lg border border-dashed border-[var(--sq-border)] p-3 text-sm text-[var(--sq-muted)]">
                    No habits selected yet. Choose a suggestion or add your own to continue.
                  </p>
                )}
                {habitError && <p className="text-sm text-[var(--sq-error)]" role="alert">{habitError}</p>}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step-3" {...motionProps}>
                <PageHeader
                  eyebrow="Make it realistic"
                  title="Set your daily goals"
                  description="Choose a target that feels achievable. Small, consistent wins add up."
                />

                <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                  {selectedHabits.map((habit) => {
                    const Icon = ICON_MAP[habit.icon] || Sprout;
                    return (
                      <Card key={habit.id} padding="sm" className="space-y-3">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="text-sm font-semibold text-[var(--sq-text)]">{habit.title}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {habit.presets.map((preset) => (
                            <Button
                              key={preset}
                              type="button"
                              size="sm"
                              variant={habit.target === preset ? 'primary' : 'secondary'}
                              aria-pressed={habit.target === preset}
                              onClick={() => updateHabitGoal(habit.id, preset)}
                            >
                              {preset}
                            </Button>
                          ))}
                        </div>

                        <Input
                          value={habit.target}
                          onChange={(event) => updateHabitGoal(habit.id, event.target.value)}
                          placeholder="Or type your own goal"
                          maxLength={36}
                          aria-label={'Goal for ' + habit.title}
                        />
                      </Card>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step-4" {...motionProps}>
                <PageHeader
                  eyebrow="Your setup is ready"
                  title={'Looking good, ' + (name.trim() || 'gardener') + '.'}
                  description={'Here is a preview of your garden and the ' + selectedHabits.length + ' habits you chose.'}
                />

                <IsometricGrove
                  habits={previewHabits}
                  growthPoints={0}
                  statusMessage="Your sprouts are ready!"
                  allCompleted={false}
                />

                <div className="flex flex-wrap gap-2">
                  {selectedHabits.map((habit) => {
                    const Icon = ICON_MAP[habit.icon] || Sprout;
                    return (
                      <span
                        key={habit.id}
                        className="inline-flex min-h-9 max-w-full min-w-0 flex-wrap items-center gap-2 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--sq-text)]"
                      >
                        <Icon className="h-4 w-4 text-[var(--sq-accent)]" aria-hidden="true" />
                        <span className="min-w-0 break-words">{habit.title}</span>
                        <span className="min-w-0 break-words text-[var(--sq-muted)]">· {habit.target}</span>
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {saveError && (
            <p className="mt-4 text-sm font-medium text-[var(--sq-error)]" role="alert">{saveError}</p>
          )}

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-[var(--sq-border)] pt-5">
            {step > 1 ? (
              <Button type="button" variant="secondary" onClick={handleBack} disabled={isSaving}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            ) : <span />}

            {step < 4 ? (
              <Button type="button" onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={handleFinish} disabled={isSaving}>
                {isSaving ? 'Saving your garden…' : 'Enter my garden'}
                {!isSaving && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
