import { useCallback, useEffect, useState } from 'react';
import { Plus, Check, Pencil, Trash2, X, RefreshCw, Sprout, Leaf, AlertCircle } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { getLocalDateString, habitsApi } from '../services/api';

const inputClass = 'sq-input min-w-0 w-full px-4 py-3 text-sm placeholder:text-[var(--sq-text-muted)]/70';
const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#183D30] px-5 py-3 text-sm font-bold text-[#F4F2E6] shadow-[0_5px_0_#102A21] transition hover:-translate-y-0.5 hover:bg-[#365B43] disabled:cursor-wait disabled:opacity-60';

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);

  const today = getLocalDateString();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await habitsApi.list(today);
      setHabits(result.habits || []);
    } catch (err) {
      setError(err.message || 'Could not load your habits.');
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => { load(); }, [load]);

  const addHabit = async (event) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanTarget = target.trim();
    if (!cleanTitle || !cleanTarget) return;

    setSaving(true);
    setError('');
    try {
      await habitsApi.create({
        title: cleanTitle,
        target: cleanTarget,
        icon: 'sprout',
        frequency: 'daily',
        growthPoints: 10,
      });
      setTitle('');
      setTarget('');
      await load();
    } catch (err) {
      setError(err.message || 'Could not add this habit.');
    } finally {
      setSaving(false);
    }
  };

  const toggleHabit = async (habit) => {
    setBusyId(habit.id);
    setError('');
    try {
      if (habit.completed) await habitsApi.undoCompletion(habit.id, today);
      else await habitsApi.complete(habit.id, today);
      await load();
    } catch (err) {
      setError(err.message || 'Could not update this habit.');
    } finally {
      setBusyId(null);
    }
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    const cleanTitle = editing?.title.trim();
    const cleanTarget = editing?.target.trim();
    if (!cleanTitle || !cleanTarget) return;

    setBusyId(editing.id);
    setError('');
    try {
      await habitsApi.update(editing.id, { title: cleanTitle, target: cleanTarget });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message || 'Could not save your changes.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteHabit = async (habit) => {
    if (!window.confirm(`Remove "${habit.title}" from your active habits?`)) return;
    setBusyId(habit.id);
    setError('');
    try {
      await habitsApi.remove(habit.id);
      await load();
    } catch (err) {
      setError(err.message || 'Could not remove this habit.');
    } finally {
      setBusyId(null);
    }
  };

  const completedCount = habits.filter((habit) => habit.completed).length;
  const completionPercent = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;

  return (
    <PageLayout
      eyebrow="GROW AT YOUR OWN PACE"
      title="Your daily rituals"
      description="Small promises, kept consistently. Plant a new habit, tend it each day, and watch your woodland grow."
    >
      <section className="relative overflow-hidden rounded-[28px] border border-[#CBD5C0] bg-[linear-gradient(120deg,#183D30_0%,#365B43_68%,#496B4C_100%)] p-5 text-[#F4F2E6] shadow-[0_22px_48px_-30px_rgba(16,42,33,.65)] sm:p-7">
        <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border border-[#B8C49A]/20" />
        <div className="relative grid gap-5 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.2em] text-[#D8B66A]">A ROUTINE TAKES ROOT</p>
            <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">Plant a new habit</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#DCE5D1]">Choose something small enough to repeat. Your progress becomes part of the grove.</p>
          </div>
          <form onSubmit={addHabit} className="grid gap-2.5 rounded-2xl border border-white/15 bg-[#102A21]/35 p-3 sm:grid-cols-[1fr_1fr_auto] sm:p-4">
            <label className="sr-only" htmlFor="new-habit-title">Habit name</label>
            <input id="new-habit-title" className="w-full rounded-xl border border-white/15 bg-[#FBFAF2] px-3.5 py-3 text-sm text-[#183D30] outline-none placeholder:text-[#8A9584] focus:border-[#D8B66A] focus:ring-2 focus:ring-[#D8B66A]/25" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Habit name" maxLength={80} required />
            <label className="sr-only" htmlFor="new-habit-target">Daily target</label>
            <input id="new-habit-target" className="w-full rounded-xl border border-white/15 bg-[#FBFAF2] px-3.5 py-3 text-sm text-[#183D30] outline-none placeholder:text-[#8A9584] focus:border-[#D8B66A] focus:ring-2 focus:ring-[#D8B66A]/25" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="Daily target" maxLength={80} required />
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D8B66A] px-4 py-3 text-sm font-extrabold text-[#183D30] transition hover:bg-[#E7CA83] disabled:opacity-60">
              <Plus size={16} />{saving ? 'Planting…' : 'Plant habit'}
            </button>
          </form>
        </div>
      </section>

      {error && <div role="alert" className="flex items-start gap-2 rounded-2xl border border-[#A63A46]/25 bg-[#FBFAF2] px-4 py-3 text-sm font-medium text-[#A63A46]"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}

      <section className="overflow-hidden rounded-[28px] border border-[#CBD5C0] bg-[linear-gradient(145deg,#FBFAF2_0%,#EEF2E7_100%)] p-4 shadow-[0_18px_42px_-28px_rgba(24,61,48,.35)] sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.18em] text-[#718B63]">YOUR GROWING ROUTINE</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#183D30]">Today’s rituals</h2>
            <p className="mt-1 text-xs text-[#687665]">{completedCount} of {habits.length} habits tended today</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><p className="font-display text-2xl font-semibold text-[#183D30]">{completionPercent}%</p><p className="text-[10px] font-bold uppercase tracking-wider text-[#687665]">Complete</p></div>
            <button type="button" onClick={load} disabled={loading} aria-label="Refresh habits" className="rounded-xl border border-[#CBD5C0] bg-[#FBFAF2] p-2.5 text-[#365B43] transition hover:bg-[#E2E9D8] disabled:opacity-50"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
          </div>
        </div>
        <div className="mb-5 h-2 overflow-hidden rounded-full bg-[#DCE5D1]"><div className="h-full rounded-full bg-gradient-to-r from-[#365B43] to-[#8EA477] transition-all duration-500" style={{ width: `${completionPercent}%` }} /></div>

        {loading ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading habits">{[0, 1, 2].map((item) => <div key={item} className="h-[76px] animate-pulse rounded-2xl border border-[#D9DDCC] bg-[#F0F0E4]" />)}</div>
        ) : habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#BEC8B1] bg-[#FBFAF2]/70 px-5 py-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E2E9D8] text-[#496B4C]"><Sprout size={27} /></div>
            <h3 className="mt-4 font-display text-xl font-semibold text-[#183D30]">A fresh patch of earth</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#687665]">Your first habit is the beginning of your woodland. Add one above to get started.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {habits.map((habit) => (
              <article key={habit.id} className={`rounded-2xl border p-3 transition-colors sm:p-4 ${habit.completed ? 'border-[#B8C49A] bg-[#E2E9D8]/65' : 'border-[#D9DDCC] bg-[#FBFAF2] hover:border-[#9EAF8B]'} ${busyId === habit.id ? 'opacity-65' : ''}`}>
                {editing?.id === habit.id ? (
                  <form onSubmit={saveEdit} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
                    <input className={inputClass} value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} aria-label="Edit habit name" required />
                    <input className={inputClass} value={editing.target} onChange={(event) => setEditing({ ...editing, target: event.target.value })} aria-label="Edit daily target" required />
                    <button type="submit" disabled={busyId === habit.id} className={primaryButton}><Check size={16} />Save</button>
                    <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[#CBD5C0] px-4 py-3 text-[#365B43] hover:bg-[#E2E9D8]" aria-label="Cancel edit"><X size={16} /></button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => toggleHabit(habit)} disabled={busyId === habit.id} aria-pressed={habit.completed} aria-label={habit.completed ? `Undo ${habit.title}` : `Complete ${habit.title}`} className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition ${habit.completed ? 'border-[#365B43] bg-[#183D30] text-[#F4F2E6]' : 'border-[#CBD5C0] bg-[#E2E9D8] text-[#496B4C] hover:border-[#718B63] hover:bg-[#DCE5D1]'}`}><Check size={19} strokeWidth={2.8} /></button>
                    <div className="min-w-0 flex-1">
                      <h3 className={`truncate text-sm font-bold sm:text-base ${habit.completed ? 'text-[#687665] line-through decoration-[#718B63]' : 'text-[#183D30]'}`}>{habit.title}</h3>
                      <p className="mt-0.5 text-xs text-[#687665]">{habit.target} <span className="mx-1 text-[#A5B09B]">·</span> +{habit.growthPoints} growth points</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${habit.completed ? 'bg-[#365B43]/10 text-[#365B43]' : 'bg-[#F5EEDB] text-[#806D4B]'}`}>{habit.completed ? 'Tended' : 'Waiting'}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setEditing({ id: habit.id, title: habit.title, target: habit.target })} disabled={busyId === habit.id} aria-label={`Edit ${habit.title}`} className="rounded-lg p-2 text-[#687665] transition hover:bg-[#E2E9D8] hover:text-[#183D30]"><Pencil size={15} /></button>
                      <button type="button" onClick={() => deleteHabit(habit)} disabled={busyId === habit.id} aria-label={`Delete ${habit.title}`} className="rounded-lg p-2 text-[#8B7770] transition hover:bg-[#F8E7E1] hover:text-[#A63A46]"><Trash2 size={15} /></button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
        {!loading && habits.length > 0 && completionPercent === 100 && <p className="mt-5 flex items-center gap-2 border-t border-[#CBD5C0] pt-4 text-xs font-bold text-[#365B43]"><Leaf size={15} className="text-[#D8B66A]" />Every ritual tended. Your woodland is thriving.</p>}
      </section>
    </PageLayout>
  );
}
