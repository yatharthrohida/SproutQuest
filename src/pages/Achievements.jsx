import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, Flame, Flower2, Leaf, MoonStar, RefreshCw, ShieldCheck, Star, Sprout, Trophy } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import { getLocalDateString, habitsApi } from '../services/api';

export const MILESTONES = [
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
  sage: { icon: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]', line: 'bg-[var(--sq-accent)]', ring: 'border-[var(--sq-accent)]', tag: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]' },
  gold: { icon: 'bg-[var(--sq-gold-soft)] text-[var(--sq-coins)]', line: 'bg-[var(--sq-coins)]', ring: 'border-[var(--sq-coins)]', tag: 'bg-[var(--sq-gold-soft)] text-[var(--sq-coins)]' },
  rose: { icon: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]', line: 'bg-[var(--sq-accent)]', ring: 'border-[var(--sq-accent)]', tag: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]' },
  teal: { icon: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]', line: 'bg-[var(--sq-accent)]', ring: 'border-[var(--sq-accent)]', tag: 'bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]' },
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

  useEffect(() => {
    load();
  }, [load]);

  const evaluated = useMemo(() => MILESTONES.map((milestone) => {
    const current = milestone.value(progress);
    const earned = current >= milestone.target;
    return {
      ...milestone,
      current,
      earned,
      percentage: Math.min(100, Math.round((current / milestone.target) * 100)),
      remaining: Math.max(0, milestone.target - current),
    };
  }), [progress]);

  const earnedCount = evaluated.filter((milestone) => milestone.earned).length;
  const nextMilestone = evaluated
    .filter((milestone) => !milestone.earned)
    .sort((a, b) => (a.remaining / a.target) - (b.remaining / b.target))[0];
  const categories = ['Growth', 'Consistency', 'Presence'];

  return (
    <PageLayout
      eyebrow="Milestones"
      title="Achievements"
      description="Every milestone marks a moment when your small actions became something bigger. Keep showing up and your progress will add up."
      action={(
        <Button variant="secondary" onClick={load} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
          Refresh
        </Button>
      )}
    >
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--sq-accent)]">Your progress so far</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--sq-text)] sm:text-3xl">
              {loading
                ? 'Counting your milestones…'
                : earnedCount === MILESTONES.length
                  ? 'You have earned every milestone.'
                  : 'Every step leaves a mark.'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--sq-muted)]">
              A record of the goals you have reached through growth and consistency.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-4 py-3">
            <Trophy size={23} className="text-[var(--sq-coins)]" aria-hidden="true" />
            <div>
              <p className="font-display text-2xl font-bold tabular-nums text-[var(--sq-text)]">
                {loading ? '—' : earnedCount + '/' + MILESTONES.length}
              </p>
              <p className="text-sm text-[var(--sq-muted)]">Milestones earned</p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="mb-2 flex justify-between gap-3 text-sm text-[var(--sq-muted)]">
            <span>Collection progress</span>
            <span className="font-semibold tabular-nums text-[var(--sq-text)]">
              {loading ? '—' : Math.round((earnedCount / MILESTONES.length) * 100) + '%'}
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]"
            role="progressbar"
            aria-label="Achievement progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={loading ? 0 : Math.round((earnedCount / MILESTONES.length) * 100)}
          >
            <div
              className="h-full rounded-full bg-[var(--sq-accent)] transition-[width] duration-300"
              style={{ width: (earnedCount / MILESTONES.length) * 100 + '%' }}
            />
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-2 gap-3" aria-label="Achievement statistics">
        <Card padding="sm">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
            <Sprout size={16} className="text-[var(--sq-accent)]" aria-hidden="true" />
            Total growth
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--sq-text)]">
            {loading ? '—' : Number(progress.totalGrowthPoints || 0).toLocaleString()}
            <span className="ml-1 text-sm font-medium text-[var(--sq-muted)]">points</span>
          </p>
        </Card>
        <Card padding="sm">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--sq-muted)]">
            <Flame size={16} className="text-[var(--sq-coins)]" aria-hidden="true" />
            Current streak
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-[var(--sq-text)]">
            {loading ? '—' : Number(progress.currentStreak || 0)}
            <span className="ml-1 text-sm font-medium text-[var(--sq-muted)]">days</span>
          </p>
        </Card>
      </section>

      {error && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-error)]/35">
          <p role="alert" className="text-sm text-[var(--sq-error)]">{error}</p>
          <Button variant="secondary" size="sm" onClick={load}>Try again</Button>
        </Card>
      )}

      {nextMilestone && !loading && (
        <Card padding="md">
          <p className="text-sm font-semibold text-[var(--sq-muted)]">Your next milestone</p>
          <div className="mt-2 flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
              <Star size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-bold text-[var(--sq-text)]">{nextMilestone.name}</h3>
              <p className="mt-0.5 text-sm text-[var(--sq-muted)]">
                {nextMilestone.remaining.toLocaleString()} {nextMilestone.unit} to go
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]">
                <div
                  className={['h-full rounded-full', TONES[nextMilestone.tone].line].join(' ')}
                  style={{ width: nextMilestone.percentage + '%' }}
                />
              </div>
            </div>
            <span className="text-sm font-semibold tabular-nums text-[var(--sq-muted)]">{nextMilestone.percentage}%</span>
          </div>
        </Card>
      )}

      {categories.map((category) => {
        const categoryItems = evaluated.filter((item) => item.category === category);
        const categoryEarned = categoryItems.filter((item) => item.earned).length;
        return (
          <section key={category} className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--sq-accent)]">Milestone group</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--sq-text)]">{category}</h2>
              </div>
              <span className="text-sm font-medium text-[var(--sq-muted)]">{categoryEarned} / {categoryItems.length} earned</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {categoryItems.map((milestone) => {
                const Icon = milestone.icon;
                const tone = TONES[milestone.tone];
                return (
                  <Card
                    key={milestone.id}
                    padding="md"
                    className={['flex min-w-0 flex-col', milestone.earned ? tone.ring : ''].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className={['grid h-11 w-11 place-items-center rounded-xl', tone.icon].join(' ')}>
                        <Icon size={21} aria-hidden="true" />
                      </span>
                      <span className={[
                        'rounded-lg px-2.5 py-1 text-sm font-medium',
                        milestone.earned ? tone.tag : 'bg-[var(--sq-surface-subtle)] text-[var(--sq-muted)]',
                      ].join(' ')}>
                        {loading ? 'Loading' : milestone.earned ? 'Earned' : 'In progress'}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[var(--sq-text)]">{milestone.name}</h3>
                    <p className="mt-1 min-h-10 text-sm leading-5 text-[var(--sq-muted)]">{milestone.description}</p>
                    <div className="mt-auto pt-4">
                      <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                        <span className="text-[var(--sq-muted)]">
                          {Math.min(milestone.current, milestone.target).toLocaleString()} / {milestone.target.toLocaleString()}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--sq-text)]">{milestone.percentage}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]">
                        <div
                          className={['h-full rounded-full transition-[width] duration-300', tone.line].join(' ')}
                          style={{ width: milestone.percentage + '%' }}
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        );
      })}

      <Card padding="sm" className="flex items-start gap-2">
        <Leaf size={16} className="mt-0.5 shrink-0 text-[var(--sq-accent)]" aria-hidden="true" />
        <p className="text-sm leading-6 text-[var(--sq-muted)]">
          Milestones are calculated from your live growth points and current streak. They are not stored as separate achievement records, so your progress always reflects the latest account data.
        </p>
      </Card>
    </PageLayout>
  );
}
