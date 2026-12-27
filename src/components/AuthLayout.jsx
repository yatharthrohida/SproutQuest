import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';
import Card from './Card';
import PageHeader from './PageHeader';

function GardenIllustration() {
  return (
    <svg viewBox="0 0 240 200" className="mx-auto w-full max-w-[240px] select-none" aria-hidden="true">
      <ellipse cx="120" cy="170" rx="86" ry="14" fill="var(--sq-muted)" opacity=".18" />
      <path d="M54 134L120 166L186 134L120 102Z" fill="var(--sq-accent)" />
      <path d="M54 134L120 166V180L54 148Z" fill="var(--sq-muted)" />
      <path d="M186 134L120 166V180L186 148Z" fill="var(--sq-border)" />
      <path d="M95 130C95 112 93 102 88 92M95 110C102 102 106 98 110 92" stroke="var(--sq-muted)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="88" cy="86" r="18" fill="var(--sq-accent)" />
      <circle cx="106" cy="88" r="15" fill="var(--sq-surface-subtle)" />
      <circle cx="96" cy="74" r="16" fill="var(--sq-accent)" />
      <ellipse cx="146" cy="130" rx="18" ry="9" fill="var(--sq-surface-subtle)" stroke="var(--sq-accent)" strokeWidth="1.5" />
      <path d="M120 144V134M120 136C113 132 110 137 116 140ZM120 135C127 131 130 136 124 139Z" stroke="var(--sq-surface)" strokeWidth="2.5" strokeLinecap="round" fill="var(--sq-coins)" />
    </svg>
  );
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  asideHeadline = 'A world that grows when you do.',
  asideBody = 'Build small habits, keep your promises to yourself, and watch your garden grow.',
}) {
  const prefersReducedMotion = useReducedMotion();
  const enterMotion = prefersReducedMotion ? {} : {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.25 },
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--sq-bg)] px-4 py-8 text-[var(--sq-text)] sm:px-6">
      <div className="mx-auto grid w-full max-w-[1000px] grid-cols-1 items-stretch gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.aside
          {...enterMotion}
          className="hidden flex-col justify-between rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] p-7 lg:flex"
        >
          <div>
            <Link to="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--sq-accent)]">
              <BrandMark size={42} />
              <span>
                <strong className="block font-display text-xl font-bold tracking-tight text-[var(--sq-text)]">SproutQuest</strong>
                <span className="mt-0.5 block text-sm text-[var(--sq-muted)]">A world, grown daily.</span>
              </span>
            </Link>
            <div className="mt-14 max-w-sm">
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-[var(--sq-text)]">{asideHeadline}</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--sq-muted)]">{asideBody}</p>
            </div>
          </div>
          <GardenIllustration />
        </motion.aside>

        <motion.main
          {...enterMotion}
          className="flex min-w-0 flex-col justify-center"
        >
          <Card padding="lg" className="w-full sm:p-8">
            <div className="mb-7 flex items-center gap-3 lg:hidden">
              <BrandMark size={40} />
              <span>
                <strong className="block font-display text-lg font-bold text-[var(--sq-text)]">SproutQuest</strong>
                <span className="block text-sm text-[var(--sq-muted)]">A world, grown daily.</span>
              </span>
            </div>
            <PageHeader
              eyebrow="SproutQuest account"
              title={title}
              description={subtitle}
              className="mb-7"
            />
            {children}
          </Card>
        </motion.main>
      </div>
    </div>
  );
}
