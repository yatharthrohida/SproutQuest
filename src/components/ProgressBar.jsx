import { motion, useReducedMotion } from 'motion/react';

const VARIANT_CLASSES = {
  forest: 'bg-[#355E46]',
  sage: 'bg-[#86A789]',
  gold: 'bg-[#E9BD69]',
  blossom: 'bg-[#E8B4B8]',
};

const TRACK_CLASSES = {
  forest: 'bg-[#DCE7DA]',
  sage: 'bg-[#E3EBE0]',
  gold: 'bg-[#F5E6C4]',
  blossom: 'bg-[#F5DCE0]',
};

export default function ProgressBar({
  value = 0,
  max = 100,
  variant = 'forest',
  height = 'md',
  label = 'Progress',
}) {
  const prefersReducedMotion = useReducedMotion();
  const safeMax = max > 0 ? max : 100;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const heightClass = height === 'sm' ? 'h-2' : 'h-3';
  const fillClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.forest;
  const trackClass = TRACK_CLASSES[variant] || TRACK_CLASSES.forest;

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
