import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const CHAPTERS = [
  {
    chapter: 'PROLOGUE · THE LAST SEED',
    title: 'A garden above the clouds.',
    body: 'Long ago, a small valley drifted between the stars. Its roots held the memory of every promise kept. But when the gardeners stopped showing up for the little things, the flowers folded and the valley began to fade.',
    note: 'The world is quiet. It is waiting.',
  },
  {
    chapter: 'CHAPTER I · THE KEEPER',
    title: 'One tiny light remained.',
    body: 'At the heart of the valley, a little moth named Lumi guarded the last living seed. Lumi could not make the garden bloom alone. It needed someone who would return, even on ordinary days.',
    note: 'Small acts are powerful here.',
  },
  {
    chapter: 'CHAPTER II · YOUR ARRIVAL',
    title: 'The garden remembers.',
    body: 'You are the new Keeper. Every habit you complete sends life through the roots: seedlings grow, rare flowers appear, and forgotten paths open again. There is no perfect pace. Just keep tending what matters.',
    note: 'Your first chapter starts today.',
  },
];

export default function StoryIntroGate({ children }) {
  const { user, isLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  const storageKey = user?.id ? `sproutquest_story_seen_${user.id}` : '';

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

  return (
    <>
      {children}
      {open && user?.isAuthenticated && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#160D16]/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="story-title">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-[30px] border border-[#D8B875]/35 bg-[#241A28] text-[#F8F1E9] shadow-2xl">
            <div className="absolute inset-0 pointer-events-none opacity-50" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(197,138,152,.28), transparent 58%)' }} />
            <div className="relative p-6 sm:p-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-[#D8B875]"><BookOpen size={15} /> THE SPROUTQUEST CHRONICLES</div>
                <button type="button" onClick={finish} aria-label="Close story" className="rounded-full p-2 text-[#CDBFCB] transition hover:bg-white/10 hover:text-white"><X size={18} /></button>
              </div>
              <div className="mx-auto my-8 flex h-28 w-28 items-center justify-center rounded-full border border-[#D8B875]/40 bg-[#3B293B] shadow-[0_0_70px_rgba(197,138,152,.18)]">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-[24px] bg-[#5B1F35]">
                  <Sparkles className="absolute -right-3 -top-3 text-[#E5C27E]" size={22} />
                  <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
                    <path d="M32 49V29" stroke="#F8F1E9" strokeWidth="3" strokeLinecap="round" />
                    <path d="M32 35C19 35 16 24 19 17C29 17 35 24 32 35Z" fill="#A9B38E" />
                    <path d="M32 29C32 17 42 12 50 15C50 25 42 32 32 29Z" fill="#E6B9C2" />
                    <circle cx="32" cy="50" r="4" fill="#D8B875" />
                  </svg>
                </div>
              </div>
              <p className="text-center text-[10px] font-bold tracking-[.24em] text-[#D8B875]">{CHAPTERS[step].chapter}</p>
              <h1 id="story-title" className="mt-3 text-center font-display text-3xl font-semibold leading-tight sm:text-4xl">{CHAPTERS[step].title}</h1>
              <p className="mx-auto mt-5 max-w-xl text-center text-sm leading-7 text-[#D7C9D2] sm:text-base">{CHAPTERS[step].body}</p>
              <p className="mt-5 text-center font-display text-sm italic text-[#E6B9C2]">{CHAPTERS[step].note}</p>
              <div className="mt-9 flex items-center justify-between gap-3">
                <div className="flex gap-1.5" aria-label={`Story page ${step + 1} of ${CHAPTERS.length}`}>
                  {CHAPTERS.map((chapter, index) => <span key={chapter.chapter} className={`h-1.5 rounded-full transition-all ${index === step ? 'w-8 bg-[#D8B875]' : 'w-1.5 bg-white/25'}`} />)}
                </div>
                <div className="flex items-center gap-2">
                  {step > 0 && <button type="button" onClick={() => setStep((value) => value - 1)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-[#E8DDE5] transition hover:bg-white/10"><ArrowLeft size={16} /> Back</button>}
                  {step < CHAPTERS.length - 1 ? <button type="button" onClick={() => setStep((value) => value + 1)} className="inline-flex items-center gap-2 rounded-xl bg-[#D8B875] px-5 py-3 text-sm font-bold text-[#2A1B26] transition hover:bg-[#E8CA8C]">Continue <ArrowRight size={16} /></button> : <button type="button" onClick={finish} className="inline-flex items-center gap-2 rounded-xl bg-[#D8B875] px-5 py-3 text-sm font-bold text-[#2A1B26] transition hover:bg-[#E8CA8C]">Enter the garden <Sparkles size={16} /></button>}
                </div>
              </div>
              <button type="button" onClick={finish} className="mx-auto mt-5 block text-xs text-[#9D8D9A] underline-offset-4 hover:text-white hover:underline">Skip prologue</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
