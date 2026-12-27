import { useCallback, useEffect, useState } from 'react';
import { Plus, Check, Pencil, Trash2, X, RefreshCw, Sprout, Leaf, AlertCircle } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { getLocalDateString, habitsApi } from '../services/api';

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

  useEffect(() => {
    load();
  }, [load]);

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
    if (!window.confirm('Remove "' + habit.title + '" from your active habits?')) return;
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
  const completionPercent = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  return (
    <PageLayout
      eyebrow="Build your routine"
      title="Habits"
      description="Keep the promises that matter to you. Add a habit, set a realistic target, and track it day by day."
    >
      <Card padding="lg">
        <div className="mb-5">
          <h2 className="font-display text-xl font-bold text-[var(--sq-text)]">Add a habit</h2>
          <p className="mt-1 text-sm text-[var(--sq-muted)]">Start small. You can edit the name or target whenever you need.</p>
        </div>
        <form onSubmit={addHabit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Input
            id="new-habit-title"
            label="Habit name"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Read a few pages"
            maxLength={80}
            required
          />
          <Input
            id="new-habit-target"
            label="Daily target"
            value={target}
            onChange={(event) => setTarget(event.target.value)}
            placeholder="e.g. 10 pages"
            maxLength={80}
            required
          />
          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            <Plus size={16} aria-hidden="true" />
            {saving ? 'Adding…' : 'Add habit'}
          </Button>
        </form>
      </Card>

      {error && (
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 border-[var(--sq-error)]/35">
          <p role="alert" className="flex items-start gap-2 text-sm text-[var(--sq-error)]">
            <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
          <Button variant="secondary" size="sm" onClick={load}>Try again</Button>
        </Card>
      )}

      <Card padding="lg">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--sq-text)]">Your habits</h2>
            <p className="mt-1 text-sm text-[var(--sq-muted)]">
              {completedCount} of {habits.length} completed today
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold tabular-nums text-[var(--sq-text)]">{completionPercent}%</span>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>

        <div
          className="mb-5 h-2 overflow-hidden rounded-full bg-[var(--sq-surface-subtle)]"
          role="progressbar"
          aria-label="Today's habit completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionPercent}
        >
          <div
            className="h-full rounded-full bg-[var(--sq-accent)] transition-[width] duration-300"
            style={{ width: completionPercent + '%' }}
          />
        </div>

        {loading ? (
          <div className="rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface-subtle)] px-4 py-10 text-center" aria-busy="true" aria-live="polite">
            <p className="text-sm text-[var(--sq-muted)]">Loading your habits…</p>
          </div>
        ) : habits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--sq-border-strong)] px-5 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--sq-surface-subtle)] text-[var(--sq-accent)]">
              <Sprout size={24} aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-[var(--sq-text)]">A fresh start</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[var(--sq-muted)]">
              You have no habits yet. Add your first one above and it will appear here each day.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {habits.map((habit) => (
              <article
                key={habit.id}
                className={[
                  'rounded-xl border p-3 transition-colors sm:p-4',
                  habit.completed
                    ? 'border-[var(--sq-border)] bg-[var(--sq-surface-subtle)]'
                    : 'border-[var(--sq-border)] bg-[var(--sq-surface)]',
                  busyId === habit.id ? 'opacity-60' : '',
                ].join(' ')}
              >
                {editing?.id === habit.id ? (
                  <form onSubmit={saveEdit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
                    <Input
                      label="Habit name"
                      value={editing.title}
                      onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                      required
                    />
                    <Input
                      label="Daily target"
                      value={editing.target}
                      onChange={(event) => setEditing({ ...editing, target: event.target.value })}
                      required
                    />
                    <Button type="submit" disabled={busyId === habit.id}>
                      <Check size={16} aria-hidden="true" />
                      Save
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => setEditing(null)} aria-label="Cancel edit">
                      <X size={16} aria-hidden="true" />
                      Cancel
                    </Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant={habit.completed ? 'primary' : 'secondary'}
                      onClick={() => toggleHabit(habit)}
                      disabled={busyId === habit.id}
                      aria-pressed={habit.completed}
                      aria-label={habit.completed ? 'Undo ' + habit.title : 'Complete ' + habit.title}
                      className="min-h-11 min-w-11 px-2"
                    >
                      <Check size={18} strokeWidth={2.8} aria-hidden="true" />
                    </Button>
                    <div className="min-w-0 flex-1">
                      <h3 className={[
                        'truncate text-sm font-semibold sm:text-base',
                        habit.completed ? 'text-[var(--sq-muted)] line-through' : 'text-[var(--sq-text)]',
                      ].join(' ')}>
                        {habit.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[var(--sq-muted)]">
                        {habit.target} · +{habit.growthPoints} growth points
                      </p>
                    </div>
                    <span className="rounded-lg bg-[var(--sq-surface-subtle)] px-2.5 py-1 text-sm font-medium text-[var(--sq-muted)]">
                      {habit.completed ? 'Completed' : 'Not completed'}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditing({ id: habit.id, title: habit.title, target: habit.target })}
                        disabled={busyId === habit.id}
                        aria-label={'Edit ' + habit.title}
                        className="min-h-11 min-w-11 px-2"
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteHabit(habit)}
                        disabled={busyId === habit.id}
                        aria-label={'Delete ' + habit.title}
                        className="min-h-11 min-w-11 px-2 text-[var(--sq-error)] hover:text-[var(--sq-error)]"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {!loading && habits.length > 0 && completionPercent === 100 && (
          <p className="mt-5 flex items-center gap-2 border-t border-[var(--sq-border)] pt-4 text-sm font-semibold text-[var(--sq-accent)]">
            <Leaf size={16} aria-hidden="true" />
            All habits completed for today.
          </p>
        )}
      </Card>
    </PageLayout>
  );
}
