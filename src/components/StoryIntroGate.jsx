import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import { useAuth } from '../context/useAuth';

const CHAPTERS = [
  {
    chapter: 'Prologue · The last seed',
    title: 'A garden above the clouds.',
    body: 'Long ago, a small valley drifted between the stars. Its roots held the memory of every promise kept. But when the gardeners stopped showing up for the little things, the flowers folded and the valley began to fade.',
    note: 'The world is quiet. It is waiting.',
  },
  {
    chapter: 'Chapter I · The keeper',
    title: 'One tiny light remained.',
    body: 'At the heart of the valley, a little moth named Lumi guarded the last living seed. Lumi could not make the garden bloom alone. It needed someone who would return, even on ordinary days.',
    note: 'Small acts are powerful here.',
  },
  {
    chapter: 'Chapter II · Your arrival',
    title: 'The garden remembers.',
    body: 'You are the new Keeper. Every habit you complete sends life through the roots: seedlings grow, rare flowers appear, and forgotten paths open again. There is no perfect pace. Just keep tending what matters.',
    note: 'Your first chapter starts today.',
  },
];

function GardenIllustration() {
  return (
    <svg viewBox="0 0 160 112" className="h-28 w-40" aria-hidden="true">
      <path d="M18 72L80 102L142 72L80 42Z" fill="var(--sq-accent)" />
      <path d="M18 72L80 102V111L18 82Z" fill="var(--sq-muted)" />
      <path d="M142 72L80 102V111L142 82Z" fill="var(--sq-border)" />
      <path d="M79 72V38" stroke="var(--sq-muted)" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 52C54 52 48 34 54 21C73 20 84 34 78 52Z" fill="var(--sq-accent)" />
      <path d="M80 43C80 22 98 12 114 18C114 36 100 48 80 43Z" fill="var(--sq-accent)" />
      <path d="M80 73C66 73 62 62 65 54C77 54 84 63 80 73Z" fill="var(--sq-surface-subtle)" />
      <circle cx="119" cy="58" r="4" fill="var(--sq-coins)" />
    </svg>
  );
}

export default function StoryIntroGate({ children }) {
  const { user, isLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const storageKey = user?.id ? 'sproutquest_story_seen_' + user.id : '';

  useEffect(() => {
    if (isLoading || !user?.isAuthenticated || !storageKey) return;
    try {
      setOpen(localStorage.getItem(storageKey) !== 'true');
    } catch {
      setOpen(false);
    }
  }, [isLoading, user?.isAuthenticated, storageKey]);

  useEffect(() => {
    const replay = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener('sproutquest:replay-story', replay);
    return () => window.removeEventListener('sproutquest:replay-story', replay);
  }, []);

  const finish = () => {
    try {
      if (storageKey) localStorage.setItem(storageKey, 'true');
    } catch {
      // The story can still be dismissed when browser storage is unavailable.
    }
    setOpen(false);
    setStep(0);
  };

  const chapter = CHAPTERS[step];

  return (
    <>
      {children}
      {open && user?.isAuthenticated && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-title"
          aria-describedby="story-description"
        >
          <Card as="div" padding="lg" className="relative my-auto w-full max-w-2xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--sq-muted)]">SproutQuest story</p>
                <p className="mt-0.5 text-xs text-[var(--sq-muted)]">A short introduction to your world</p>
              </div>
              <Button variant="ghost" size="sm" onClick={finish} aria-label="Close story" className="min-h-11 min-w-11 px-2">
                <X size={18} aria-hidden="true" />
              </Button>
            </div>

            <div className="my-5 flex justify-center">
              <GardenIllustration />
            </div>

            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-[var(--sq-accent)]">{chapter.chapter}</p>
              <h1 id="story-title" className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-[var(--sq-text)] sm:text-3xl">
                {chapter.title}
              </h1>
              <p id="story-description" className="mt-4 text-sm leading-7 text-[var(--sq-muted)] sm:text-base">
                {chapter.body}
              </p>
              <p className="mt-4 text-sm font-semibold text-[var(--sq-text)]">{chapter.note}</p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sq-border)] pt-5">
              <div
                className="flex items-center gap-2"
                role="progressbar"
                aria-label="Story progress"
                aria-valuemin={1}
                aria-valuemax={CHAPTERS.length}
                aria-valuenow={step + 1}
              >
                {CHAPTERS.map((item, index) => (
                  <span
                    key={item.chapter}
                    className={[
                      'h-2 rounded-full',
                      index === step ? 'w-8 bg-[var(--sq-accent)]' : 'w-2 bg-[var(--sq-border-strong)]',
                    ].join(' ')}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {step > 0 && (
                  <Button variant="secondary" onClick={() => setStep((value) => value - 1)}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Back
                  </Button>
                )}
                {step < CHAPTERS.length - 1 ? (
                  <Button onClick={() => setStep((value) => value + 1} )}>
                    Continue
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                ) : (
                  <Button onClick={finish}>
                    Enter the garden
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={finish}
              className="mx-auto mt-4 flex min-h-10 items-center rounded-lg px-3 text-sm text-[var(--sq-muted)] underline-offset-4 hover:text-[var(--sq-text)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sq-accent)]"
            >
              Skip introduction
            </button>
          </Card>
        </div>
      )}
    </>
  );
}
