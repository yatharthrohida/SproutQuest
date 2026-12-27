import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

function BotanicalCornerArt() {
  return (
    <svg viewBox="0 0 240 200" className="mx-auto w-full max-w-[240px] select-none" aria-hidden="true">
      <ellipse cx="120" cy="170" rx="86" ry="14" fill="var(--sq-text)" opacity=".28" />
      <path d="M54 134L120 166L186 134L120 102Z" fill="var(--sq-accent)" />
      <path d="M54 134L120 166V180L54 148Z" fill="var(--sq-muted)" />
      <path d="M186 134L120 166V180L186 148Z" fill="var(--sq-muted)" />
      <path d="M95 130C95 112 93 102 88 92M95 110C102 102 106 98 110 92" stroke="var(--sq-muted)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="88" cy="86" r="18" fill="var(--sq-muted)" /><circle cx="106" cy="88" r="15" fill="var(--sq-surface-subtle)" /><circle cx="96" cy="74" r="16" fill="var(--sq-muted)" />
      <ellipse cx="146" cy="130" rx="18" ry="9" fill="var(--sq-accent)" stroke="var(--sq-accent)" strokeWidth="1.5" />
      <path d="M120 144V134M120 136C113 132 110 137 116 140ZM120 135C127 131 130 136 124 139Z" stroke="var(--sq-surface)" strokeWidth="2.5" strokeLinecap="round" fill="var(--sq-coins)" />
    </svg>
  );
}

export default function AuthLayout({ title, subtitle, children, asideHeadline = 'A world that grows when you do.', asideBody = 'Keep a promise to yourself. Watch the valley answer with a new leaf, a new flower, a path you have not seen before.' }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--sq-ivory)] px-4 py-8 text-[var(--sq-text)] sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 items-stretch gap-6 lg:grid-cols-[1fr_1.05fr]">
        <motion.aside initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className="relative hidden flex-col justify-between overflow-hidden rounded-[30px] border border-[var(--sq-dark-wine)] bg-[var(--sq-burgundy)] p-8 shadow-[var(--sq-shadow-card)] lg:flex">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--sq-wine)]/50 blur-3xl" />
          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark size={46} />
              <span><strong className="block font-display text-2xl font-semibold tracking-tight text-[var(--sq-ivory)]">SproutQuest</strong><span className="mt-1 block text-xs text-[var(--sq-text-on-dark-muted)]">A world, grown daily.</span></span>
            </Link>
            <div className="mt-14 max-w-sm">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-gold)]/35 bg-[var(--sq-dark-wine)]/75 px-3 py-1.5 text-[10px] font-bold tracking-[.16em] text-[var(--sq-ivory)]"><Sparkles size={13} className="text-[var(--sq-gold)]" /> A LIVING BOTANICAL WORLD</span>
              <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[var(--sq-ivory)]">{asideHeadline}</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--sq-text-on-dark-muted)]">{asideBody}</p>
            </div>
          </div>
          <div className="relative pt-8"><BotanicalCornerArt /></div>
        </motion.aside>

        <motion.main initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, delay: .06 }} className="flex flex-col justify-center rounded-[30px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-6 shadow-[var(--sq-shadow-card)] sm:p-9">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><BrandMark size={42} /><span><strong className="block font-display text-xl font-semibold text-[var(--sq-burgundy)]">SproutQuest</strong><span className="block text-[11px] text-[var(--sq-muted)]">A world, grown daily.</span></span></div>
          <div className="mb-7"><p className="mb-2 text-[10px] font-bold tracking-[.18em] text-[var(--sq-sage)]">WELCOME TO THE GROVE</p><h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--sq-burgundy)] sm:text-4xl">{title}</h1><p className="mt-2 text-sm leading-6 text-[var(--sq-muted)]">{subtitle}</p></div>
          {children}
        </motion.main>
      </div>
    </div>
  );
}
