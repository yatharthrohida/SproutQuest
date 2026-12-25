import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus, X, Sparkles } from 'lucide-react';
import QuestCard from './QuestCard';
import ProgressBar from './ProgressBar';

export default function QuestPanel({ habits, onToggleHabit, onAddHabit }) {
  const prefersReducedMotion = useReducedMotion();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    onAddHabit({
      title: trimmedTitle,
      target: newTarget.trim() || 'Daily goal',
    });
    setNewTitle('');
    setNewTarget('');
    setIsAdding(false);
  };

  return (
    <section
      aria-label="Today's Quests"
      className="bg-[var(--sq-cream)] rounded-[26px] border border-[var(--sq-border)] p-4 sm:p-5 shadow-[var(--sq-shadow-card)] flex flex-col justify-between"
    >
      <div>
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display font-bold text-xl text-[var(--sq-burgundy)] leading-tight">
              Today&apos;s Quests
            </h2>
            <p className="text-xs sm:text-sm text-[var(--sq-text-muted)] font-medium mt-0.5">
              {completedCount} of {totalCount} completed ({percentage}%)
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAdding((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--sq-burgundy)] hover:bg-[var(--sq-dark-wine)] text-[var(--sq-ivory)] font-semibold text-xs sm:text-sm transition-colors cursor-pointer shadow-xs"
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
            variant={percentage === 100 ? 'gold' : 'rose'}
            label="Daily quest completion"
          />
        </div>

        {/* Optional Inline New Quest Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              onSubmit={handleSubmit}
              className="overflow-hidden mb-3"
            >
              <div className="p-3 rounded-2xl bg-[var(--sq-ivory)] border border-[var(--sq-border)] space-y-2.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Quest name (e.g., Stretch)"
                  maxLength={48}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/70 focus:outline-none focus:border-[var(--sq-burgundy)]"
                  autoFocus
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="Target (e.g., 10 mins)"
                    maxLength={32}
                    className="flex-1 px-3 py-2 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-sm text-[var(--sq-text)] placeholder:text-[var(--sq-text-muted)]/70 focus:outline-none focus:border-[var(--sq-burgundy)]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[var(--sq-wine)] hover:bg-[var(--sq-burgundy)] text-[var(--sq-ivory)] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    Plant
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Quest List */}
        <div className="space-y-2.5">
          {habits.map((habit) => (
            <QuestCard
              key={habit.id}
              habit={habit}
              onToggle={onToggleHabit}
            />
          ))}
        </div>
      </div>

      {/* Footer Celebration Hint */}
      {percentage === 100 && (
        <div className="mt-4 pt-3 border-t border-[var(--sq-border)] flex items-center gap-2 text-xs font-semibold text-[var(--sq-burgundy)]">
          <Sparkles className="w-4 h-4 text-[var(--sq-gold)]" />
          <span>Certified garden legend. All quests cleared!</span>
        </div>
      )}
    </section>
  );
}
