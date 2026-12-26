import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Flame, RefreshCw, Sparkles, Target, TrendingUp, ChevronLeft, ChevronRight, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { getLocalDateString, habitsApi } from '../services/api';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function parseLocalDate(value) {
  return new Date(`${value}T12:00:00`);
}
function dateKey(date) {
  return getLocalDateString(date);
}
function shiftDate(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}
function mondayIndex(date) {
  return (date.getDay() + 6) % 7;
}
function Metric({ icon: Icon, label, value, detail }) {
  return <div className="border-b border-[var(--sq-border)] py-4 sm:border-b-0 sm:border-l sm:pl-5 first:border-l-0 first:pl-0">
    <div className="flex items-center gap-2 text-[var(--sq-text-muted)]"><Icon size={15} /><span className="text-[10px] font-bold uppercase tracking-[.13em]">{label}</span></div>
    <p className="mt-2 font-display text-3xl font-semibold text-[var(--sq-burgundy)]">{value}</p>
    <p className="mt-1 text-[11px] text-[var(--sq-text-muted)]">{detail}</p>
  </div>;
}
function HeatCell({ date, count, compact = false }) {
  const level = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
  const colors = [
    'bg-[#e9e2d3]',
    'bg-[#d6c5a1]',
    'bg-[#b5bd91]',
    'bg-[#7f956c]',
    'bg-[#405d43]',
  ];
  const label = date ? `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}: ${count} habit ${count === 1 ? 'completion' : 'completions'}` : 'Future date';
  return <div
    title={label}
    aria-label={label}
    className={`rounded-[4px] ${colors[level]} ${compact ? 'h-[10px] w-[10px] sm:h-[11px] sm:w-[11px]' : 'aspect-square w-full'} ${date ? 'transition-transform hover:scale-125 hover:ring-2 hover:ring-[var(--sq-gold)]' : 'opacity-35'}`}
  />;
}
function HeatLegend() {
  return <div className="flex items-center gap-1.5 text-[10px] text-[var(--sq-text-muted)]"><span>Less</span>{[0,1,2,3,4].map((level) => <span key={level} className={`h-[11px] w-[11px] rounded-[3px] ${['bg-[#e9e2d3]','bg-[#d6c5a1]','bg-[#b5bd91]','bg-[#7f956c]','bg-[#405d43]'][level]}`} />)}<span>More</span></div>;
}

export default function Analytics() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('year');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await habitsApi.getProgress(getLocalDateString());
      if (!response?.progress || !Array.isArray(response.progress.dailyActivity)) {
        throw new Error('The server returned an incomplete activity history. Please refresh and try again.');
      }
      setProgress(response.progress);
    } catch (err) {
      setError(err.message || 'Could not load your analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const today = useMemo(() => parseLocalDate(progress?.date || getLocalDateString()), [progress?.date]);
  const activityMap = useMemo(() => new Map((progress?.dailyActivity || []).map((item) => [item.date, Number(item.completed) || 0])), [progress?.dailyActivity]);
  const activityFor = (date) => activityMap.get(dateKey(date)) || 0;
  const activeDays = (progress?.dailyActivity || []).filter((item) => Number(item.completed) > 0).length;
  const yearCompletions = (progress?.dailyActivity || []).reduce((sum, item) => sum + (Number(item.completed) || 0), 0);
  const currentMonthDays = useMemo(() => {
    const first = new Date(today.getFullYear(), today.getMonth(), 1, 12);
    const offset = mondayIndex(first);
    const days = [];
    for (let i = 0; i < offset; i += 1) days.push(null);
    const count = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= count; day += 1) days.push(new Date(today.getFullYear(), today.getMonth(), day, 12));
    return days;
  }, [today]);
  const yearGrid = useMemo(() => {
    const first = new Date(today.getFullYear(), 0, 1, 12);
    const start = shiftDate(first, -mondayIndex(first));
    const weeks = [];
    let cursor = start;
    while (cursor <= today || weeks.length === 0) {
      const week = [];
      for (let day = 0; day < 7; day += 1) {
        const date = shiftDate(cursor, day);
        week.push(date.getFullYear() === today.getFullYear() && date <= today ? date : null);
      }
      weeks.push(week);
      cursor = shiftDate(cursor, 7);
    }
    return weeks;
  }, [today]);

  const weekDates = useMemo(() => {
    const monday = shiftDate(today, -mondayIndex(today));
    return Array.from({ length: 7 }, (_, index) => shiftDate(monday, index));
  }, [today]);
  const weekTotal = weekDates.reduce((sum, date) => sum + activityFor(date), 0);
  const monthTotal = currentMonthDays.reduce((sum, date) => sum + (date ? activityFor(date) : 0), 0);
  const bestMonthDay = currentMonthDays.filter(Boolean).reduce((best, date) => activityFor(date) > activityFor(best) ? date : best, null);

  const periodTitle = period === 'week' ? 'This week' : period === 'month' ? MONTHS[today.getMonth()] : `The ${today.getFullYear()} growing season`;
  const periodTotal = period === 'week' ? weekTotal : period === 'month' ? monthTotal : yearCompletions;

  return (
    <PageLayout eyebrow="THE RECORD OF YOUR RETURN" title="Your progress" description="Every small action leaves a mark. Watch your consistency take root over time.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[var(--sq-text-muted)]">Your activity, grown one day at a time</p>
        <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-border)] bg-[var(--sq-cream)] px-4 py-2 text-xs font-bold text-[var(--sq-burgundy)] transition hover:border-[var(--sq-gold)] disabled:opacity-50"><RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh report</button>
      </div>

      {error && <div role="alert" className="rounded-2xl border border-[var(--sq-error)]/30 bg-[var(--sq-cream)] p-5 text-sm text-[var(--sq-error)]"><p className="font-bold">Your report could not be loaded.</p><p className="mt-1">{error}</p><button type="button" onClick={load} className="mt-3 font-bold underline">Try again</button></div>}

      <section className="grid grid-cols-2 gap-x-5 sm:grid-cols-4">
        <Metric icon={Sparkles} label="Lifetime growth" value={loading ? '—' : (progress?.totalGrowthPoints || 0).toLocaleString()} detail="Growth points earned" />
        <Metric icon={Flame} label="Current streak" value={loading ? '—' : `${progress?.currentStreak || 0} days`} detail="Consecutive active days" />
        <Metric icon={Target} label="Today's habits" value={loading ? '—' : `${progress?.completedToday || 0}/${progress?.totalActiveHabits || 0}`} detail="Completed today" />
        <Metric icon={TrendingUp} label="Active days" value={loading ? '—' : activeDays.toLocaleString()} detail="Days with at least one completion" />
      </section>

      {!loading && !error && Number(progress?.totalActiveHabits || 0) === 0 && yearCompletions === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sq-border-strong)] bg-[var(--sq-cream)] px-6 py-12 text-center">
          <Sprout className="mx-auto mb-3 text-[var(--sq-sage)]" size={32} />
          <h2 className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Your first leaf starts with one habit.</h2>
          <p className="mt-2 text-sm text-[var(--sq-text-muted)]">Create a habit and your activity will begin appearing here.</p>
          <Link to="/habits" className="mt-5 inline-flex rounded-full bg-[var(--sq-burgundy)] px-5 py-3 text-sm font-bold text-[var(--sq-ivory)]">Create a habit</Link>
        </div>
      ) : (
        <section className="rounded-[28px] border border-[var(--sq-border)] bg-[var(--sq-cream)] p-5 shadow-[var(--sq-shadow-card)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-[10px] font-bold tracking-[.18em] text-[var(--sq-sage)]">YOUR CONTRIBUTION GARDEN</p><h2 className="mt-1 font-display text-2xl font-semibold text-[var(--sq-burgundy)]">Consistency over perfection.</h2></div>
            <div className="text-right"><p className="font-display text-3xl font-semibold text-[var(--sq-burgundy)]">{loading ? '—' : periodTotal.toLocaleString()}</p><p className="text-[10px] uppercase tracking-[.13em] text-[var(--sq-text-muted)]">Habit check-ins · {periodTitle}</p></div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-[var(--sq-border)] bg-[var(--sq-ivory)] p-1" role="tablist" aria-label="Analytics time range">
              {['week','month','year'].map((item) => <button key={item} type="button" role="tab" aria-selected={period === item} onClick={() => setPeriod(item)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${period === item ? 'bg-[var(--sq-burgundy)] text-[var(--sq-ivory)] shadow-sm' : 'text-[var(--sq-text-muted)] hover:text-[var(--sq-burgundy)]'}`}>{item}</button>)}
            </div>
            <HeatLegend />
          </div>

          {loading ? <div className="mt-8 h-44 animate-pulse rounded-2xl bg-[var(--sq-ivory)]" /> : (
            <>
              {period === 'week' && <div className="mt-7 grid grid-cols-7 gap-2 sm:gap-4">
                {weekDates.map((date) => {
                  const count = activityFor(date);
                  const full = count > 0 && count >= Number(progress?.totalActiveHabits || 1);
                  return <div key={dateKey(date)} className="flex min-w-0 flex-col items-center gap-2">
                    <span className="text-[10px] font-bold text-[var(--sq-text-muted)]">{WEEKDAYS[mondayIndex(date)]}</span>
                    <div className="flex h-28 w-full items-end justify-center rounded-2xl bg-[var(--sq-ivory)] p-2 sm:h-36"><div className={`w-full max-w-12 rounded-t-xl transition-all ${full ? 'bg-[var(--sq-sage)]' : count ? 'bg-[var(--sq-dusty-rose)]' : 'bg-[var(--sq-border-strong)]'}`} style={{ height: `${count ? Math.max(10, Math.min(100, count / Math.max(1, progress?.totalActiveHabits || count) * 100)) : 5}%` }} title={`${count} completions`} /></div>
                    <span className={`text-[11px] font-bold ${dateKey(date) === progress?.date ? 'text-[var(--sq-burgundy)]' : 'text-[var(--sq-text-muted)]'}`}>{date.getDate()}</span>
                    <span className="text-[10px] tabular-nums text-[var(--sq-text-muted)]">{count}</span>
                  </div>;
                })}
              </div>}

              {period === 'month' && <div className="mt-7">
                <div className="mb-2 grid grid-cols-7 gap-2">{WEEKDAYS.map((day) => <span key={day} className="text-center text-[10px] font-bold uppercase tracking-wider text-[var(--sq-text-muted)]">{day}</span>)}</div>
                <div className="grid grid-cols-7 gap-2 sm:gap-3">
                  {currentMonthDays.map((date, index) => date ? <div key={dateKey(date)} className="flex flex-col items-center gap-1.5">
                    <HeatCell date={date} count={activityFor(date)} />
                    <span className={`text-[10px] ${dateKey(date) === progress?.date ? 'font-extrabold text-[var(--sq-burgundy)]' : 'text-[var(--sq-text-muted)]'}`}>{date.getDate()}</span>
                  </div> : <div key={`empty-${index}`} />)}
                </div>
                <p className="mt-5 text-xs text-[var(--sq-text-muted)]">{MONTHS[today.getMonth()]}: <strong className="text-[var(--sq-burgundy)]">{monthTotal}</strong> habit check-ins across <strong className="text-[var(--sq-burgundy)]">{currentMonthDays.filter((date) => date && activityFor(date) > 0).length}</strong> active days.</p>
              </div>}

              {period === 'year' && <div className="mt-7">
                <div className="overflow-x-auto pb-3">
                  <div className="min-w-[680px]">
                    <div className="mb-2 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${yearGrid.length}, minmax(0, 1fr))` }}>
                      {yearGrid.map((week, index) => {
                        const firstDay = week.find(Boolean);
                        const showMonth = firstDay && (index === 0 || firstDay.getDate() <= 7);
                        return <span key={index} className="h-4 overflow-visible text-[9px] text-[var(--sq-text-muted)]">{showMonth ? MONTHS[firstDay.getMonth()].slice(0,3) : ''}</span>;
                      })}
                    </div>
                    <div className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${yearGrid.length}, minmax(0, 1fr))` }}>
                      {yearGrid.map((week, weekIndex) => <div key={weekIndex} className="grid grid-rows-7 gap-[3px]">
                        {week.map((date, dayIndex) => <div key={dayIndex}>{date ? <HeatCell date={date} count={activityFor(date)} compact /> : <div className="h-[10px] w-[10px]" />}</div>)}
                      </div>)}
                    </div>
                    <div className="mt-3 flex justify-between text-[10px] text-[var(--sq-text-muted)]"><span>Jan</span><span>Dec</span></div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--sq-border)] pt-4 sm:grid-cols-3">
                  <div><p className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">{yearCompletions}</p><p className="text-[10px] uppercase tracking-wider text-[var(--sq-text-muted)]">Check-ins this year</p></div>
                  <div><p className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">{activeDays}</p><p className="text-[10px] uppercase tracking-wider text-[var(--sq-text-muted)]">Days you showed up</p></div>
                  <div className="col-span-2 sm:col-span-1"><p className="font-display text-2xl font-semibold text-[var(--sq-burgundy)]">{activeDays ? Math.round(yearCompletions / activeDays * 10) / 10 : 0}</p><p className="text-[10px] uppercase tracking-wider text-[var(--sq-text-muted)]">Average check-ins / active day</p></div>
                </div>
              </div>}
            </>
          )}

          {!loading && period === 'month' && bestMonthDay && monthTotal > 0 && <p className="mt-5 flex items-center gap-2 border-t border-[var(--sq-border)] pt-4 text-xs text-[var(--sq-text-muted)]"><Activity size={14} className="text-[var(--sq-sage)]" /> Your most active day this month was <strong className="text-[var(--sq-burgundy)]">{bestMonthDay.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</strong> with {activityFor(bestMonthDay)} check-ins.</p>}
          <p className="mt-5 text-[10px] leading-5 text-[var(--sq-text-muted)]">Each square represents one day. Darker squares mean more completed habits. Hover over a square to see its exact date and count.</p>
        </section>
      )}
    </PageLayout>
  );
}
