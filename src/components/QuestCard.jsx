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
          ? 'bg-[#EEF5EC] border-[#86A789]/60 shadow-none'
          : 'bg-[#FFFCF5] border-[#E5DEC9] hover:border-[#86A789] hover:bg-[#FFF9EB] shadow-[var(--sq-shadow-soft)]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* Icon Badge */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            habit.completed
              ? 'bg-[#DCE7DA] text-[#355E46]'
              : 'bg-[#F6F3E8] text-[#AD8968] group-hover:bg-[#EFE9D8]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>

        {/* Title & Target */}
        <div className="min-w-0">
          <p
            className={`font-display font-bold text-sm sm:text-[15px] truncate transition-colors ${
              habit.completed
                ? 'text-[#355E46] line-through decoration-[#86A789] decoration-2'
                : 'text-[#2B3A30]'
            }`}
          >
            {habit.title}
          </p>
          <p className="text-xs text-[#69786B] font-medium truncate">
            {habit.target}
          </p>
        </div>
      </div>

      {/* Right: Growth pill + Circular Checkbox */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span
          className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-display font-bold transition-colors ${
            habit.completed
              ? 'bg-[#355E46]/10 text-[#355E46]'
              : 'bg-[#FDF3DC] text-[#9A7132]'
          }`}
        >
          +{habit.growthPoints}
        </span>

        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
            habit.completed
              ? 'bg-[#355E46] border-[#355E46] text-[#FFFCF5]'
              : 'bg-[#FFFCF5] border-[#C9C1AA] group-hover:border-[#355E46]'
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
