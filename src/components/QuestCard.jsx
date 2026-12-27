import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Code2,
  Droplets,
  Dumbbell,
  Music,
  BookOpen,
  Wind,
  Sprout,
  Check,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';

const HABIT_ICONS = {
  code: Code2,
  droplets: Droplets,
  dumbbell: Dumbbell,
  music: Music,
  'book-open': BookOpen,
  wind: Wind,
};

export default function QuestCard({
  habit,
  onToggle,
  onEdit,
  onDelete,
  isBusy = false,
}) {
  const prefersReducedMotion = useReducedMotion();
  const Icon = HABIT_ICONS[habit.icon] || Sprout;

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(habit.title);
  const [editTarget, setEditTarget] = useState(habit.target);
  const [editError, setEditError] = useState('');

  const handleOpenEdit = (e) => {
    e.stopPropagation();
    setEditTitle(habit.title);
    setEditTarget(habit.target);
    setEditError('');
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setEditError('Title is required.');
      return;
    }

    setEditError('');
    try {
      await onEdit(habit.id, {
        title: trimmedTitle,
        target: editTarget.trim() || 'Daily',
      });
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message || 'Could not update habit.');
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(habit.id);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSaveEdit}
        className="p-3 rounded-2xl bg-[var(--sq-surface)] border border-[var(--sq-border)] space-y-2"
      >
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          placeholder="Quest name"
          maxLength={120}
          className="w-full px-3 py-1.5 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-sm text-[var(--sq-text)] focus:outline-none focus:border-[var(--sq-accent)]"
          autoFocus
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={editTarget}
            onChange={(e) => setEditTarget(e.target.value)}
            placeholder="Target"
            maxLength={100}
            className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--sq-cream)] border border-[var(--sq-border)] text-xs sm:text-sm text-[var(--sq-text)] focus:outline-none focus:border-[var(--sq-burgundy)]"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="px-3 py-1.5 rounded-xl bg-[var(--sq-accent)] hover:bg-[var(--sq-accent)] disabled:opacity-60 text-[var(--sq-ivory)] font-semibold text-xs cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            aria-label="Cancel edit"
            className="p-1.5 rounded-xl bg-[var(--sq-surface-subtle)] hover:bg-[var(--sq-surface-subtle)] text-[var(--sq-text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {editError && (
          <p className="text-xs text-[var(--sq-error)] font-medium" role="alert">
            {editError}
          </p>
        )}
      </form>
    );
  }

  return (
    <motion.div
      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
      className={`w-full flex items-center justify-between gap-2 p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 group ${
        habit.completed
          ? 'bg-[var(--sq-surface-subtle)] border-[var(--sq-border)] shadow-none'
          : 'bg-[var(--sq-surface)] border-[var(--sq-border)] hover:border-[var(--sq-accent)] hover:bg-[var(--sq-surface-subtle)] shadow-[var(--sq-shadow-soft)]'
      } ${isBusy ? 'opacity-70' : ''}`}
    >
      {/* Main toggle button */}
      <button
        type="button"
        onClick={() => onToggle(habit.id)}
        disabled={isBusy}
        aria-pressed={habit.completed}
        className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer disabled:cursor-wait"
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            habit.completed
              ? 'bg-[var(--sq-accent)] text-[var(--sq-accent-contrast)]'
              : 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)] border border-[var(--sq-border)] group-hover:bg-[var(--sq-surface-subtle)]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>

        <div className="min-w-0">
          <p
            className={`font-semibold text-sm sm:text-[15px] truncate transition-colors ${
              habit.completed
                ? 'text-[var(--sq-text)] line-through decoration-[var(--sq-accent)] decoration-2'
                : 'text-[var(--sq-text)]'
            }`}
          >
            {habit.title}
          </p>
          <p className="text-xs text-[var(--sq-text-muted)] font-medium truncate">
            {habit.target}
          </p>
        </div>
      </button>

      {/* Right actions + Gold Reward pill + Circular Checkbox */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={handleOpenEdit}
            disabled={isBusy}
            aria-label={`Edit ${habit.title}`}
            title="Edit habit"
            className="p-1.5 rounded-lg text-[var(--sq-text-muted)]/70 hover:text-[var(--sq-burgundy)] hover:bg-[var(--sq-beige)]/60 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={isBusy}
            aria-label={`Delete ${habit.title}`}
            title="Delete habit"
            className="p-1.5 rounded-lg text-[var(--sq-text-muted)]/70 hover:text-[var(--sq-error)] hover:bg-[var(--sq-blush)]/45 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        <span
          className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors ${
            habit.completed
              ? 'bg-[var(--sq-gold)]/20 text-[var(--sq-burgundy)]'
              : 'bg-[var(--sq-gold-soft)] text-[var(--sq-burgundy)] border border-[var(--sq-gold)]/40'
          }`}
        >
          +{habit.growthPoints}
        </span>

        <button
          type="button"
          onClick={() => onToggle(habit.id)}
          disabled={isBusy}
          aria-label={
            habit.completed
              ? `Undo completion for ${habit.title}`
              : `Mark ${habit.title} complete`
          }
          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer disabled:cursor-wait ${
            habit.completed
              ? 'bg-[var(--sq-accent)] border-[var(--sq-accent)] text-[var(--sq-accent-contrast)]'
              : 'bg-[var(--sq-surface)] border-[var(--sq-border)] hover:border-[var(--sq-accent)]'
          }`}
        >
          {habit.completed && (
            <motion.span
              initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </motion.span>
          )}
        </button>
      </div>
    </motion.div>
  );
}
