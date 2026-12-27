import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus, X, Sprout, AlertCircle } from 'lucide-react';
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
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [addError, setAddError] = useState('');

  const completedCount = habits.filter((habit) => habit.completed).length;
  const totalCount = habits.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) {
      setAddError('Enter a habit name.');
      return;
    }
    setAddError('');
    setIsSubmittingNew(true);
    try {
      await onAddHabit({ title, target: 'Daily goal' });
      setNewTitle('');
      setIsAdding(false);
    } catch (err) {
      setAddError(err.message || 'Could not create habit.');
    } finally {
      setIsSubmittingNew(false);
    }
  };

  return (
    <section aria-label="Habits" className="rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-3 shadow-[var(--sq-shadow-soft)] sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight text-[var(--sq-text)]">Habits</h1>
          <p className="mt-0.5 text-sm text-[var(--sq-muted)]">{completedCount} of {totalCount} done · {percentage}%</p>
        </div>
        <button type="button" onClick={() => { setIsAdding((current) => !current); setAddError(''); }} aria-expanded={isAdding} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--sq-accent)] px-3 text-sm font-semibold text-[var(--sq-accent-contrast)]">
          {isAdding ? <X size={16} /> : <Plus size={16} />}{isAdding ? 'Cancel' : 'Add habit'}
        </button>
      </div>

      <div className="mb-3">
        <ProgressBar value={completedCount} max={totalCount || 1} variant="forest" height="sm" label="Today's habit progress" />
      </div>

      {error && <div role="alert" className="mb-2 flex items-start gap-2 rounded-lg border border-[var(--sq-error)]/35 bg-[var(--sq-surface-subtle)] px-3 py-2 text-sm text-[var(--sq-error)]"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{error}</span></div>}

      <AnimatePresence initial={false}>
        {isAdding && (
          <motion.form
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="mb-2 overflow-hidden"
          >
            <div className="flex gap-2">
              <input type="text" value={newTitle} onChange={(event) => { setNewTitle(event.target.value); if (addError) setAddError(''); }} placeholder="Habit name" aria-label="New habit name" maxLength={120} className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-bg)] px-3 text-sm text-[var(--sq-text)] outline-none focus:border-[var(--sq-accent)]" autoFocus />
              <button type="submit" disabled={isSubmittingNew || !newTitle.trim()} className="min-h-11 shrink-0 rounded-lg bg-[var(--sq-accent)] px-4 text-sm font-semibold text-[var(--sq-accent-contrast)] disabled:opacity-60">{isSubmittingNew ? 'Adding…' : 'Add'}</button>
            </div>
            {addError && <p role="alert" className="mt-1.5 text-sm text-[var(--sq-error)]">{addError}</p>}
          </motion.form>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="space-y-1.5" aria-busy="true" aria-label="Loading habits">
          {[0, 1, 2].map((index) => <div key={index} className="h-12 animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" />)}
        </div>
      ) : habits.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--sq-border)] px-3 py-5 text-center">
          <Sprout size={24} className="mx-auto mb-1.5 text-[var(--sq-accent)]" />
          <p className="text-sm font-semibold text-[var(--sq-text)]">No habits yet</p>
          <p className="mt-1 text-sm text-[var(--sq-muted)]">Add a habit to get started.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {habits.map((habit) => <QuestCard key={habit.id} habit={habit} compact isBusy={busyHabitId === habit.id} onToggle={onToggleHabit} onEdit={onEditHabit} onDelete={onDeleteHabit} />)}
        </div>
      )}

      {totalCount > 0 && percentage === 100 && <p className="mt-2 border-t border-[var(--sq-border)] pt-2 text-sm font-semibold text-[var(--sq-accent)]">All habits completed today.</p>}
    </section>
  );
}
