import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus, X, Sparkles, Sprout, AlertCircle } from 'lucide-react';
import QuestCard from './QuestCard';
import ProgressBar from './ProgressBar';

export default function QuestPanel({
  habits,
  isLoading = false,
  error = '',
  busyHabitId = null,
  onToggleHabit,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [addError, setAddError] = useState('');

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
      setAddError('Enter a quest name.');
      return;
    }

    setAddError('');
    setIsSubmittingNew(true);
    try {
      await onAddHabit({
        title: trimmedTitle,
        target: newTarget.trim() || 'Daily goal',
      });
      setNewTitle('');
      setNewTarget('');
      setIsAdding(false);
    } catch (err) {
      setAddError(err.message || 'Could not create habit.');
    } finally {
      setIsSubmittingNew(false);
    }
  };

  return (
    <section
      aria-label="Today's Quests"
      className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_18px_42px_-28px_rgba(24,61,48,.42)] sm:p-5"
    >
      <div>
        {/* Panel Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight text-[var(--sq-text)]">
              Today&apos;s Quests
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[var(--sq-muted)] sm:text-sm">
              {completedCount} of {totalCount} completed ({percentage}%)
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsAdding((prev) => !prev);
              setAddError('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--sq-accent)] hover:bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)] font-semibold text-xs sm:text-sm transition-colors cursor-pointer shadow-xs"
          >
            {isAdding ? (
              <>
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>New Quest</span>
              </>
            )}
          </button>
        </div>

        {/* Animated Daily Progress Bar */}
        <div className="mb-4">
          <ProgressBar
            value={completedCount}
            max={totalCount || 1}
            variant={percentage === 100 && totalCount > 0 ? 'gold' : 'forest'}
            label="Daily quest completion"
          />
        </div>

        {/* API Error Banner */}
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 p-2.5 rounded-xl bg-[var(--sq-blush)]/45 border border-[var(--sq-error)]/40 text-xs text-[var(--sq-error)] font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Inline New Quest Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              onSubmit={handleSubmit}
              className="overflow-hidden mb-3"
            >
              <div className="p-3 rounded-2xl bg-[var(--sq-bg)] border border-[var(--sq-border)] space-y-2.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value);
                    if (addError) setAddError('');
                  }}
                  placeholder="Quest name (e.g., Stretch)"
                  maxLength={120}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-muted)]/70 focus:outline-none focus:border-[var(--sq-accent)]"
                  autoFocus
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="Target (e.g., 10 mins)"
                    maxLength={100}
                    className="flex-1 px-3 py-2 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-muted)]/70 focus:outline-none focus:border-[var(--sq-burgundy)]"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingNew}
                    className="px-4 py-2 rounded-xl bg-[var(--sq-accent)] hover:bg-[var(--sq-text)] disabled:opacity-60 text-[var(--sq-accent-contrast)] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    {isSubmittingNew ? 'Planting...' : 'Plant'}
                  </button>
                </div>
                {addError && (
                  <p className="text-xs text-[var(--sq-error)] font-medium" role="alert">
                    {addError}
                  </p>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Loading, Empty, or Quest List */}
        {isLoading ? (
          <div className="space-y-2.5" aria-busy="true" aria-label="Loading habits">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-[var(--sq-ivory)] border border-[var(--sq-border)] animate-pulse"
              />
            ))}
          </div>
        ) : habits.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-2xl bg-[var(--sq-ivory)]/60 border border-dashed border-[var(--sq-border-strong)]">
            <Sprout className="w-7 h-7 mx-auto text-[var(--sq-accent)] mb-2" />
            <p className="font-display font-bold text-sm text-[var(--sq-text)]">
              No quests planted yet.
            </p>
            <p className="text-xs text-[var(--sq-muted)] mt-1">
              Click <strong>New Quest</strong> above to sprout your first habit.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {habits.map((habit) => (
              <QuestCard
                key={habit.id}
                habit={habit}
                isBusy={busyHabitId === habit.id}
                onToggle={onToggleHabit}
                onEdit={onEditHabit}
                onDelete={onDeleteHabit}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer Celebration Hint */}
      {totalCount > 0 && percentage === 100 && (
        <div className="mt-4 pt-3 border-t border-[var(--sq-border)] flex items-center gap-2 text-xs font-semibold text-[var(--sq-text)]">
          <Sparkles className="w-4 h-4 text-[var(--sq-gold)]" />
          <span>Certified garden legend. All quests cleared!</span>
        </div>
      )}
    </section>
  );
}
