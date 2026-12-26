import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Flame, Flower2, Leaf, MoonStar, RefreshCw, ShieldCheck, Sparkles, Sprout, Star, Target, Trophy } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { getLocalDateString, habitsApi } from '../services/api';

const MILESTONES = [
  { id: 'first', name: 'First Bloom', description: 'Complete your first habit and give the grove its first spark of life.', category: 'Growth', icon: Flower2, target: 10, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'sage' },
  { id: 'points50', name: 'Growing Strong', description: 'Gather 50 growth points through your daily rituals.', category: 'Growth', icon: Sprout, target: 50, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'sage' },
  { id: 'points250', name: 'Garden Keeper', description: 'Build a reserve of 250 growth points.', category: 'Growth', icon: Leaf, target: 250, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'gold' },
  { id: 'points500', name: 'Forest Guardian', description: 'Reach 500 growth points. Your care is shaping a whole woodland.', category: 'Growth', icon: ShieldCheck, target: 500, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'gold' },
  { id: 'points1000', name: 'Deep Roots', description: 'Grow your garden with 1,000 lifetime growth points.', category: 'Growth', icon: Sprout, target: 1000, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'sage' },
  { id: 'points2000', name: 'Heart of the Forest', description: 'Reach 2,000 growth points and become a true keeper of the grove.', category: 'Growth', icon: Trophy, target: 2000, unit: 'growth points', value: (progress) => Number(progress.totalGrowthPoints) || 0, tone: 'gold' },
  { id: 'streak3', name: 'Three-Day Rhythm', description: 'Return to your rituals for three days in a row.', category: 'Consistency', icon: Flame, target: 3, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'rose' },
  { id: 'streak7', name: 'A Whole Week', description: 'Keep your momentum alive for seven consecutive days.', category: 'Consistency', icon: Trophy, target: 7, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'gold' },
  { id: 'streak14', name: 'Unstoppable', description: 'Reach a two-week streak. That is a habit taking root.', category: 'Consistency', icon: Star, target: 14, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'rose' },
  { id: 'streak30', name: 'Rooted for a Month', description: 'Stay consistent for thirty days in a row.', category: 'Consistency', icon: Award, target: 30, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'gold' },
  { id: 'streak60', name: 'Two Moons', description: 'Keep your daily rhythm alive for sixty consecutive days.', category: 'Consistency', icon: MoonStar, target: 60, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'rose' },
  { id: 'streak100', name: 'Century of Care', description: 'Reach one hundred consecutive days of showing up.', category: 'Consistency', icon: Star, target: 100, unit: 'day streak', value: (progress) => Number(progress.currentStreak) || 0, tone: 'gold' },
  { id: 'active7', name: 'A Week in the Grove', description: 'Show up on seven different days this year.', category: 'Presence', icon: Leaf, target: 7, unit: 'active days this year', value: (progress) => (progress.dailyActivity || []).filter((day) => Number(day.completed) > 0).length, tone: 'sage' },
  { id: 'active30', name: 'A Month of Care', description: 'Build thirty active days across the growing season.', category: 'Presence', icon: Flower2, target: 30, unit: 'active days this year', value: (progress) => (progress.dailyActivity || []).filter((day) => Number(day.completed) > 0).length, tone: 'teal' },
  { id: 'active90', name: 'Seasoned Gardener', description: 'Reach ninety active days in the current year.', category: 'Presence', icon: Award, target: 90, unit: 'active days this year', value: (progress) => (progress.dailyActivity || []).filter((day) => Number(day.completed) > 0).length, tone: 'gold' },
];

const TONES = {
  sage: { icon: 'bg-[#E2E9D8] text-[#365B43]', line: 'from-[#718B63] to-[#B8C49A]', ring: 'border-[#B8C49A]', tag: 'bg-[#E2E9D8] text-[#365B43]' },
  gold: { icon: 'bg-[#F5EEDB] text-[#80632B]', line: 'from-[#B18B43] to-[#D8B66A]', ring: 'border-[#D8B66A]', tag: 'bg-[#F5EEDB] text-[#80632B]' },
  rose: { icon: 'bg-[#F4E7E5] text-[#8A5B56]', line: 'from-[#A56F68] to-[#D3A59A]', ring: 'border-[#D3A59A]', tag: 'bg-[#F4E7E5] text-[#8A5B56]' },
  teal: { icon: 'bg-[#E2EFF0] text-[#426879]', line: 'from-[#6C9DA2] to-[#A9D0CB]', ring: 'border-[#9CB8C6]', tag: 'bg-[#E2EFF0] text-[#426879]' },
};

export default function Achievements() {
  const [progress, setProgress] = useState({ totalGrowthPoints: 0, currentStreak: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await habitsApi.getProgress(getLocalDateString());
      setProgress(result.progress || { totalGrowthPoints: 0, currentStreak: 0 });
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load achievements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const evaluated = useMemo(() => MILESTONES.map((milestone) => {
    const current = milestone.value(progress);
    const earned = current >= milestone.target;
    return { ...milestone, current, earned, percentage: Math.min(100, Math.round((current / milestone.target) * 100)), remaining: Math.max(0, milestone.target - current) };
  }), [progress]);

  const earnedCount = evaluated.filter((milestone) => milestone.earned).length;
  const nextMilestone = evaluated.filter((milestone) => !milestone.earned).sort((a, b) => (a.remaining / a.target) - (b.remaining / b.target))[0];
  const categories = ['Growth', 'Consistency', 'Presence'];

  return (
    <PageLayout eyebrow="MILESTONES & MOMENTUM" title="The Hall of Achievements" description="Every milestone marks a moment when your small actions became something bigger. Keep showing up; the woodland remembers.">
      <section className="relative overflow-hidden rounded-[28px] border border-[#D8B66A]/45 bg-[linear-gradient(120deg,#183D30_0%,#365B43_68%,#496B4C_100%)] p-5 text-[#F4F2E6] shadow-[0_22px_48px_-30px_rgba(16,42,33,.6)] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border border-[#D8B66A]/20" />
        <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#D8B66A]">YOUR STORY SO FAR</p><h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">{loading ? 'Counting your milestones…' : earnedCount === MILESTONES.length ? 'A woodland legend.' : 'Every step leaves a mark.'}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#DCE5D1]">A collection of the goals you have reached through growth and consistency.</p></div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#102A21]/30 px-5 py-4"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#D8B66A]/15 text-[#E8CA83]"><Trophy size={25} /></div><div><p className="font-display text-3xl font-bold">{loading ? '—' : `${earnedCount}/${MILESTONES.length}`}</p><p className="text-[10px] font-bold uppercase tracking-wider text-[#DCE5D1]">Milestones earned</p></div></div>
        </div>
        <div className="relative mt-6"><div className="mb-2 flex justify-between text-xs font-semibold text-[#DCE5D1]"><span>Collection progress</span><span>{loading ? '—' : Math.round((earnedCount / MILESTONES.length) * 100)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#102A21]/55"><div className="h-full rounded-full bg-gradient-to-r from-[#B8C49A] to-[#D8B66A] transition-all duration-700" style={{ width: `${(earnedCount / MILESTONES.length) * 100}%` }} /></div></div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <article className="rounded-2xl border border-[#CBD5C0] bg-[#FBFAF2] p-4"><div className="flex items-center gap-2 text-[#718B63]"><Sprout size={16} /><span className="text-xs font-semibold">Total growth</span></div><p className="mt-2 font-display text-2xl font-bold text-[#183D30]">{loading ? '—' : Number(progress.totalGrowthPoints || 0).toLocaleString()} <span className="text-xs font-medium text-[#687665]">points</span></p></article>
        <article className="rounded-2xl border border-[#CBD5C0] bg-[#FBFAF2] p-4"><div className="flex items-center gap-2 text-[#A56F68]"><Flame size={16} /><span className="text-xs font-semibold">Current streak</span></div><p className="mt-2 font-display text-2xl font-bold text-[#183D30]">{loading ? '—' : Number(progress.currentStreak || 0)} <span className="text-xs font-medium text-[#687665]">days</span></p></article>
      </div>

      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A63A46]/25 bg-[#FBFAF2] px-4 py-3 text-sm text-[#A63A46]"><span>{error}</span><button type="button" onClick={load} className="inline-flex items-center gap-1 font-bold underline"><RefreshCw size={13} />Try again</button></div>}

      {nextMilestone && !loading && <section className="rounded-[26px] border border-[#D8B66A]/50 bg-[linear-gradient(120deg,#F5EEDB,#FBFAF2)] p-5"><div className="flex items-start gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#D8B66A]/20 text-[#80632B]"><Sparkles size={20} /></div><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold tracking-[.18em] text-[#80632B]">YOUR NEXT MILESTONE</p><h3 className="mt-1 font-display text-lg font-bold text-[#183D30]">{nextMilestone.name}</h3><p className="mt-0.5 text-xs text-[#806D4B]">{nextMilestone.remaining.toLocaleString()} {nextMilestone.unit} to go</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9DFC7]"><div className={`h-full rounded-full bg-gradient-to-r ${TONES[nextMilestone.tone].line}`} style={{ width: `${nextMilestone.percentage}%` }} /></div></div></div></section>}

      {categories.map((category) => <section key={category} className="space-y-3"><div className="flex items-end justify-between"><div><p className="text-[10px] font-extrabold tracking-[.18em] text-[#718B63]">THE JOURNEY</p><h2 className="mt-1 font-display text-2xl font-semibold text-[#183D30]">{category} milestones</h2></div><span className="text-xs font-semibold text-[#687665]">{evaluated.filter((item) => item.category === category && item.earned).length} / {evaluated.filter((item) => item.category === category).length} earned</span></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{evaluated.filter((item) => item.category === category).map((milestone) => { const Icon = milestone.icon; const tone = TONES[milestone.tone]; return <article key={milestone.id} className={`relative overflow-hidden rounded-[24px] border bg-[#FBFAF2] p-4 shadow-[0_12px_30px_-24px_rgba(24,61,48,.4)] ${milestone.earned ? tone.ring : 'border-[#D9DDCC]'}`}><div className="flex items-start justify-between gap-2"><div className={`grid h-12 w-12 place-items-center rounded-2xl ${tone.icon} ${!milestone.earned ? 'opacity-65 grayscale-[.35]' : ''}`}><Icon size={22} /></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider ${milestone.earned ? tone.tag : 'bg-[#EEF0E8] text-[#8A9584]'}`}>{loading ? '…' : milestone.earned ? 'Earned' : 'In progress'}</span></div><h3 className="mt-4 font-display text-lg font-bold text-[#183D30]">{milestone.name}</h3><p className="mt-1 min-h-10 text-xs leading-5 text-[#687665]">{milestone.description}</p><div className="mt-4"><div className="mb-1.5 flex items-center justify-between text-[10px] font-bold"><span className="text-[#687665]">{Math.min(milestone.current, milestone.target).toLocaleString()} / {milestone.target.toLocaleString()}</span><span className={milestone.earned ? 'text-[#365B43]' : 'text-[#8A9584]'}>{milestone.percentage}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#E7E9DF]"><div className={`h-full rounded-full bg-gradient-to-r ${tone.line} transition-all duration-700`} style={{ width: `${milestone.percentage}%` }} /></div></div></article>; })}</div>
      </section>)}

      <p className="flex items-start gap-2 rounded-2xl border border-[#CBD5C0] bg-[#EEF2E7] px-4 py-3 text-xs leading-5 text-[#687665]"><Leaf size={15} className="mt-0.5 shrink-0 text-[#718B63]" />Milestones are calculated from your live growth points and current streak. They are not stored as separate achievement records, so your progress always reflects the latest account data.</p>
    </PageLayout>
  );
}
