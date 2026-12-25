import { motion, useReducedMotion } from 'motion/react';
import { Sprout, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

function BotanicalCornerArt() {
  return (
    <svg
      viewBox="0 0 240 200"
      className="w-full max-w-[240px] mx-auto select-none"
      aria-hidden="true"
    >
      <ellipse cx="120" cy="170" rx="86" ry="14" fill="#2A0B16" opacity="0.28" />
      <path d="M54 134 L120 166 L186 134 L120 102 Z" fill="#858C72" />
      <path d="M54 134 L120 166 L120 180 L54 148 Z" fill="#B87962" />
      <path d="M186 134 L120 166 L120 180 L186 148 Z" fill="#8E5643" />
      {/* Mini Burgundy Blossom Tree */}
      <path
        d="M95 130 C95 112 93 102 88 92 M95 110 C102 102 106 98 110 92"
        stroke="#421525"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="88" cy="86" r="18" fill="#C58A98" />
      <circle cx="106" cy="88" r="15" fill="#E8C7CB" />
      <circle cx="96" cy="74" r="16" fill="#D59AA8" />
      <circle cx="92" cy="76" r="3.5" fill="#FFFCF8" opacity="0.8" />
      <circle cx="102" cy="82" r="2.5" fill="#C39A55" opacity="0.9" />
      {/* Pond & Sprout */}
      <ellipse cx="146" cy="130" rx="18" ry="9" fill="#C9D8D3" stroke="#E9DED2" strokeWidth="1.5" />
      <path d="M120 144 V134" stroke="#F8F1E9" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M120 136 C113 132 110 137 116 140Z" fill="#C39A55" />
      <path d="M120 135 C127 131 130 136 124 139Z" fill="#E8C7CB" />
    </svg>
  );
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  asideHeadline = 'Grow your habits, one sprout at a time.',
  asideBody = 'Every real-life win waters your floating island, unlocks rare botanicals, and keeps your streak thriving.',
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[var(--sq-ivory)] text-[var(--sq-text)] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-[980px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.08fr] gap-6 items-stretch">
        {/* Left Deep Burgundy Botanical Showcase (Desktop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="hidden lg:flex flex-col justify-between rounded-[28px] bg-[var(--sq-burgundy)] border border-[var(--sq-dark-wine)] p-8 shadow-[var(--sq-shadow-card)]"
        >
          <div>
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-[var(--sq-wine)] border border-[var(--sq-gold)]/45 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6 text-[var(--sq-gold)]" />
              </div>
              <div>
                <span className="font-display font-bold text-2xl tracking-tight text-[var(--sq-ivory)] block leading-none">
                  SproutQuest
                </span>
                <span className="text-xs font-medium text-[var(--sq-text-on-dark-muted)] mt-1 block">
                  Small habits. Big blooms.
                </span>
              </div>
            </Link>

            <div className="mt-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--sq-dark-wine)]/80 border border-[var(--sq-gold)]/35 text-xs font-semibold text-[var(--sq-ivory)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--sq-gold)]" />
                <span>Cozy Botanical Journal</span>
              </span>
              <h2 className="font-display font-bold text-3xl text-[var(--sq-ivory)] tracking-tight leading-snug mt-4">
                {asideHeadline}
              </h2>
              <p className="text-sm text-[var(--sq-text-on-dark-muted)] font-medium leading-relaxed mt-3">
                {asideBody}
              </p>
            </div>
          </div>

          <div className="pt-6">
            <BotanicalCornerArt />
          </div>
        </motion.div>

        {/* Right Form Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut', delay: 0.05 }}
          className="rounded-[28px] bg-[var(--sq-cream)] border border-[var(--sq-border)] p-6 sm:p-8 shadow-[var(--sq-shadow-card)] flex flex-col justify-center"
        >
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <div className="w-10 h-10 rounded-2xl bg-[var(--sq-burgundy)] flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5 text-[var(--sq-gold)]" />
            </div>
            <div>
              <span className="font-display font-bold text-xl text-[var(--sq-burgundy)] block leading-none">
                SproutQuest
              </span>
              <span className="text-xs font-medium text-[var(--sq-text-muted)] mt-0.5 block">
                Small habits. Big blooms.
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--sq-burgundy)] tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-[var(--sq-text-muted)] font-medium mt-1">
              {subtitle}
            </p>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}
