import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

/**
 * Floating "+10 Growth" and completion celebration overlay.
 * Renders lightweight animated badges triggered by habit completions.
 */
export default function RewardAnimation({ rewards = [], allCompleted }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-live="polite"
    >
      <AnimatePresence>
        {rewards.map((reward) => (
          <motion.div
            key={reward.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.85 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: -36, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -64, scale: 0.92 }
            }
            transition={{ duration: 0.95, ease: 'easeOut' }}
            style={{
              left: `${reward.x ?? 50}%`,
              top: `${reward.y ?? 55}%`,
            }}
            className="absolute -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--sq-cream)] border-2 border-[var(--sq-gold)] shadow-md text-[var(--sq-burgundy)] font-semibold text-sm whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--sq-gold)]" />
            <span>+{reward.amount} Growth</span>
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {allCompleted && (
          <motion.div
            key="full-bloom-banner"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="absolute bottom-4 right-4 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--sq-burgundy)] text-[var(--sq-ivory)] shadow-lg border border-[var(--sq-gold)]/45"
          >
            <Sparkles className="w-4 h-4 text-[var(--sq-gold)]" />
            <span className="font-display font-bold text-xs sm:text-sm tracking-wide">
              Bro actually did it. Island at full bloom!
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
