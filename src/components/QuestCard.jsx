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
} from 'lucide-react';

const HABIT_ICONS = {
  code: Code2,
  droplets: Droplets,
  dumbbell: Dumbbell,
  music: Music,
  'book-open': BookOpen,
  wind: Wind,
};

export default function QuestCard({ habit, onToggle }) {
  const prefersReducedMotion = useReducedMotion();
  const Icon = HABIT_ICONS[habit.icon] || Sprout;

  return (
    <motion.button
      type="button"
      onClick={() => onToggle(habit.id)}
      aria-pressed={habit.completed}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      className={`w-full text-left flex items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer group ${
        habit.completed
          ? 'bg-[var(--sq-blush)]/35 border-[var(--sq-dusty-rose)] shadow-none'
          : 'bg-[var(--sq-cream)] border-[var(--sq-border)] hover:border-[var(--sq-dusty-rose)] hover:bg-[var(--sq-cream-hover)] shadow-[var(--sq-shadow-soft)]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Icon Badge */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            habit.completed
              ? 'bg-[var(--sq-burgundy)] text-[var(--sq-ivory)]'
              : 'bg-[var(--sq-ivory)] text-[var(--sq-terracotta)] border border-[var(--sq-border)] group-hover:bg-[var(--sq-beige)]/70'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>

        {/* Title & Target */}
        <div className="min-w-0">
          <p
            className={`font-semibold text-sm sm:text-[15px] truncate transition-colors ${
              habit.completed
                ? 'text-[var(--sq-wine)] line-through decoration-[var(--sq-dusty-rose)] decoration-2'
                : 'text-[var(--sq-burgundy)]'
            }`}
          >
            {habit.title}
          </p>
          <p className="text-xs text-[var(--sq-text-muted)] font-medium truncate">
            {habit.target}
          </p>
        </div>
      </div>

      {/* Right: Antique Gold Reward pill + Circular Checkbox */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span
          className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-colors ${
            habit.completed
              ? 'bg-[var(--sq-gold)]/20 text-[var(--sq-burgundy)]'
              : 'bg-[var(--sq-gold-soft)] text-[var(--sq-burgundy)] border border-[var(--sq-gold)]/40'
          }`}
        >
          +{habit.growthPoints}
        </span>

        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
            habit.completed
              ? 'bg-[var(--sq-burgundy)] border-[var(--sq-burgundy)] text-[var(--sq-ivory)]'
              : 'bg-[var(--sq-cream)] border-[var(--sq-border-strong)] group-hover:border-[var(--sq-burgundy)]'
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
        </span>
      </div>
    </motion.button>
  );
}
