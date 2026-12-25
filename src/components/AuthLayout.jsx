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
      <ellipse cx="120" cy="170" rx="86" ry="14" fill="#355E46" opacity="0.12" />
      <path d="M54 134 L120 166 L186 134 L120 102 Z" fill="#8EB97D" />
      <path d="M54 134 L120 166 L120 180 L54 148 Z" fill="#AD8968" />
      <path d="M186 134 L120 166 L120 180 L186 148 Z" fill="#8E6A4B" />
      {/* Mini Cherry Tree */}
      <path
        d="M95 130 C95 112 93 102 88 92 M95 110 C102 102 106 98 110 92"
        stroke="#7A5C41"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="88" cy="86" r="18" fill="#E8B4B8" />
      <circle cx="106" cy="88" r="15" fill="#F2C8CC" />
      <circle cx="96" cy="74" r="16" fill="#F4D0D3" />
      <circle cx="92" cy="76" r="3.5" fill="#FFFCF5" opacity="0.7" />
      {/* Pond & Sprout */}
      <ellipse cx="146" cy="130" rx="18" ry="9" fill="#98CED4" stroke="#C7DFD7" strokeWidth="1.5" />
      <path d="M120 144 V134" stroke="#355E46" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M120 136 C113 132 110 137 116 140Z" fill="#6D9773" />
      <path d="M120 135 C127 131 130 136 124 139Z" fill="#86A789" />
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
    <div className="min-h-screen bg-[#F6F3E8] text-[#2B3A30] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-[980px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.08fr] gap-6 items-stretch">
        {/* Left Cozy Botanical Showcase (Desktop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="hidden lg:flex flex-col justify-between rounded-[28px] bg-[#E3EBE0] border border-[#CFDCCA] p-8 shadow-[var(--sq-shadow-card)]"
        >
          <div>
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-[#355E46] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6 text-[#F6F3E8]" />
              </div>
              <div>
                <span className="font-display font-black text-2xl tracking-tight text-[#2B3A30] block leading-none">
                  SproutQuest
                </span>
                <span className="text-xs font-semibold text-[#5A6D5E] mt-1 block">
                  Small habits. Big blooms.
                </span>
              </div>
            </Link>

            <div className="mt-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFCF5] border border-[#D4E0D0] text-xs font-display font-bold text-[#355E46]">
                <Sparkles className="w-3.5 h-3.5 text-[#E9BD69]" />
                <span>Cozy Habit Garden</span>
              </span>
              <h2 className="font-display font-black text-3xl text-[#2B3A30] tracking-tight leading-snug mt-4">
                {asideHeadline}
              </h2>
              <p className="text-sm text-[#5A6D5E] font-medium leading-relaxed mt-3">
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
          className="rounded-[28px] bg-[#FFFCF5] border border-[#E5DEC9] p-6 sm:p-8 shadow-[var(--sq-shadow-card)] flex flex-col justify-center"
        >
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <div className="w-10 h-10 rounded-2xl bg-[#355E46] flex items-center justify-center shadow-sm">
              <Sprout className="w-5 h-5 text-[#F6F3E8]" />
            </div>
            <div>
              <span className="font-display font-black text-xl text-[#2B3A30] block leading-none">
                SproutQuest
              </span>
              <span className="text-xs font-medium text-[#69786B] mt-0.5 block">
                Small habits. Big blooms.
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#2B3A30] tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-[#69786B] font-medium mt-1">
              {subtitle}
            </p>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}
