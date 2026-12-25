import { motion, useReducedMotion } from 'motion/react';

const VARIANT_CLASSES = {
  burgundy: 'bg-[var(--sq-burgundy)]',
  rose: 'bg-[var(--sq-dusty-rose)]',
  gold: 'bg-[var(--sq-gold)]',
  sage: 'bg-[var(--sq-sage)]',
  // Aliases kept for backwards compatibility
  forest: 'bg-[var(--sq-dusty-rose)]',
  blossom: 'bg-[var(--sq-dusty-rose)]',
};

const TRACK_CLASSES = {
  burgundy: 'bg-[var(--sq-beige)]',
  rose: 'bg-[var(--sq-beige)]',
  gold: 'bg-[var(--sq-gold-soft)]',
  sage: 'bg-[var(--sq-sage-soft)]',
  forest: 'bg-[var(--sq-beige)]',
  blossom: 'bg-[var(--sq-blush)]/45',
};

export default function ProgressBar({
  value = 0,
  max = 100,
  variant = 'rose',
  height = 'md',
  label = 'Progress',
}) {
  const prefersReducedMotion = useReducedMotion();
  const safeMax = max > 0 ? max : 100;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const heightClass = height === 'sm' ? 'h-2' : 'h-3';
  const fillClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.rose;
  const trackClass = TRACK_CLASSES[variant] || TRACK_CLASSES.rose;

  return (
    <div
      className={`w-full ${heightClass} ${trackClass} rounded-full overflow-hidden`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={`h-full ${fillClass} rounded-full`}
        initial={false}
        animate={{ width: `${percentage}%` }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 220, damping: 26 }
        }
      />
    </div>
  );
}
