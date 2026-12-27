import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Code2, Droplets, Dumbbell, Music, BookOpen, Wind, Sprout, Check, Pencil, Trash2, X } from 'lucide-react';

const HABIT_ICONS = {
  code: Code2,
  droplets: Droplets,
  dumbbell: Dumbbell,
  music: Music,
  'book-open': BookOpen,
  wind: Wind,
};

export default function QuestCard({ habit, onToggle, onEdit, onDelete, isBusy = false, compact = false }) {
  const prefersReducedMotion = useReducedMotion();
  const Icon = HABIT_ICONS[habit.icon] || Sprout;
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(habit.title);
  const [editTarget, setEditTarget] = useState(habit.target);
  const [editError, setEditError] = useState('');

  const handleOpenEdit = () => {
    setEditTitle(habit.title);
    setEditTarget(habit.target);
    setEditError('');
    setIsEditing(true);
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    const title = editTitle.trim();
    if (!title) {
      setEditError('Title is required.');
      return;
    }
    setEditError('');
    try {
      await onEdit(habit.id, { title, target: editTarget.trim() || 'Daily' });
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message || 'Could not update habit.');
    }
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSaveEdit} className="rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface)] p-2.5">
        <input type="text" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} placeholder="Habit name" maxLength={120} aria-label="Habit name" className="min-h-10 w-full rounded-lg border border-[var(--sq-border)] bg-[var(--sq-bg)] px-3 text-sm text-[var(--sq-text)] outline-none focus:border-[var(--sq-accent)]" autoFocus />
        <div className="mt-2 flex gap-2">
          <input type="text" value={editTarget} onChange={(event) => setEditTarget(event.target.value)} placeholder="Target" maxLength={100} aria-label="Habit target" className="min-h-10 min-w-0 flex-1 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-bg)] px-3 text-sm text-[var(--sq-text)] outline-none focus:border-[var(--sq-accent)]" />
          <button type="submit" disabled={isBusy} className="min-h-10 rounded-lg bg-[var(--sq-accent)] px-3 text-sm font-semibold text-[var(--sq-accent-contrast)] disabled:opacity-60">Save</button>
          <button type="button" onClick={() => setIsEditing(false)} aria-label="Cancel edit" className="grid min-h-10 min-w-10 place-items-center rounded-lg bg-[var(--sq-surface-subtle)] text-[var(--sq-text)]"><X size={16} /></button>
        </div>
        {editError && <p className="mt-1.5 text-sm text-[var(--sq-error)]" role="alert">{editError}</p>}
      </form>
    );
  }

  return (
    <motion.div
      whileTap={prefersReducedMotion ? undefined : { scale: 0.995 }}
      className={\`group flex min-h-[52px] items-center gap-1.5 rounded-lg border px-1.5 transition-colors \${habit.completed ? 'border-[var(--sq-border)] bg-[var(--sq-surface-subtle)]' : 'border-[var(--sq-border)] bg-[var(--sq-surface)] hover:border-[var(--sq-accent)]'} \${isBusy ? 'opacity-70' : ''}\`}
    >
      <button type="button" onClick={() => onToggle(habit.id)} disabled={isBusy} aria-pressed={habit.completed} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-wait">
        <span className={\`grid h-8 w-8 shrink-0 place-items-center rounded-lg \${habit.completed ? 'bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)]' : 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]'}\`}>
          <Icon size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={\`block truncate text-sm font-semibold \${habit.completed ? 'text-[var(--sq-muted)] line-through decoration-[var(--sq-accent)] decoration-2' : 'text-[var(--sq-text)]'}\`}>{habit.title}</span>
          <span className="block truncate text-sm text-[var(--sq-muted)]">{habit.target}</span>
        </span>
      </button>

      {onEdit && <button type="button" onClick={handleOpenEdit} disabled={isBusy} aria-label={\`Edit \${habit.title}\`} title="Edit habit" className="grid min-h-10 min-w-10 place-items-center rounded-lg text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-accent)] disabled:opacity-50"><Pencil size={15} /></button>}
      {onDelete && <button type="button" onClick={() => onDelete(habit.id)} disabled={isBusy} aria-label={\`Delete \${habit.title}\`} title="Delete habit" className="grid min-h-10 min-w-10 place-items-center rounded-lg text-[var(--sq-muted)] hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-error)] disabled:opacity-50"><Trash2 size={15} /></button>}
      {!compact && <span className="hidden rounded-full bg-[var(--sq-gold-soft)] px-2 py-1 text-sm font-semibold text-[var(--sq-coins)] sm:inline-flex">+{habit.growthPoints}</span>}
      <button type="button" onClick={() => onToggle(habit.id)} disabled={isBusy} aria-label={habit.completed ? \`Undo completion for \${habit.title}\` : \`Mark \${habit.title} complete\`} className={\`grid min-h-11 min-w-11 shrink-0 place-items-center rounded-lg border transition-colors disabled:cursor-wait \${habit.completed ? 'border-[var(--sq-accent)] bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)]' : 'border-[var(--sq-border)] bg-[var(--sq-surface)] text-transparent hover:border-[var(--sq-accent)]'}\`}>
        {habit.completed && <Check size={17} strokeWidth={3} />}
      </button>
    </motion.div>
  );
}
