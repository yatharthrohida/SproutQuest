import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, Circle, Coins, Plus, Trash2, AlertCircle } from 'lucide-react';
import { getLocalDateString, todosApi, walletApi } from '../services/api';

const inputClass = 'min-w-0 rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] px-3 py-2 text-sm text-[var(--sq-text)] outline-none focus:border-[var(--sq-coins)]';

export default function TodoCoinPanel({ onBalanceChange }) {
  const [date, setDate] = useState(() => getLocalDateString());
  const [todos, setTodos] = useState([]);
  const [balance, setBalance] = useState(0);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const [todoResult, walletResult] = await Promise.all([
      todosApi.list(date),
      walletApi.get(),
    ]);
    setTodos(todoResult.todos || []);
    setBalance(walletResult.balance || 0);
    onBalanceChange?.(walletResult.balance || 0);
  }, [date, onBalanceChange]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([todosApi.list(date), walletApi.get()])
      .then(([todoResult, walletResult]) => {
        if (!active) return;
        setTodos(todoResult.todos || []);
        setBalance(walletResult.balance || 0);
        onBalanceChange?.(walletResult.balance || 0);
        setError('');
      })
      .catch((err) => { if (active) setError(err.message || 'Could not load your tasks.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [date, onBalanceChange]);

  const addTodo = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError('');
    try {
      await todosApi.create({ title: title.trim(), date });
      setTitle('');
      await refresh();
    } catch (err) {
      setError(err.message || 'Could not add this task.');
    } finally {
      setSaving(false);
    }
  };

  const toggleTodo = async (todo) => {
    if (date !== getLocalDateString()) return;
    setBusyId(todo.id);
    setError('');
    try {
      const result = await todosApi.setCompleted(todo.id, !todo.completed);
      if (!todo.completed && result.coinLimitReached) {
        setError('Daily coin limit reached');
      }
      if (result.coinsAwarded > 0) {
        const nextBalance = (await walletApi.get()).balance || 0;
        setBalance(nextBalance);
        onBalanceChange?.(nextBalance);
      }
      await refresh();
    } catch (err) {
      setError(err.message || 'Could not update this task.');
    } finally {
      setBusyId(null);
    }
  };

  const removeTodo = async (todoId) => {
    setBusyId(todoId);
    setError('');
    try {
      await todosApi.remove(todoId);
      await refresh();
    } catch (err) {
      setError(err.message || 'Could not delete this task.');
    } finally {
      setBusyId(null);
    }
  };

  const isToday = date === getLocalDateString();
  const completed = todos.filter((todo) => todo.completed).length;

  return (
    <section className="relative overflow-hidden rounded-[26px] border border-[var(--sq-border)] bg-[var(--sq-surface)] p-4 shadow-[0_12px_32px_-22px_rgba(68,43,33,.4)] sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[.18em] text-[var(--sq-accent)]">SMALL STEPS, REAL PROGRESS</p>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--sq-text)]">One-time tasks</h2>
          <p className="mt-0.5 text-xs text-[var(--sq-muted)]">{completed} of {todos.length} completed · +15 coins per task</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--sq-gold)]/50 bg-[var(--sq-gold-soft)] px-3 py-2 text-sm font-bold text-[var(--sq-burgundy)]">
          <Coins size={17} className="text-[var(--sq-gold)]" /> {balance.toLocaleString()} coins
        </div>
      </div>

      <form onSubmit={addTodo} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="Add a one-time task…" className={inputClass + ' flex-1'} aria-label="Task title" />
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} aria-label="Task due date" />
        <button type="submit" disabled={saving || !title.trim()} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--sq-burgundy)] px-4 py-2 text-sm font-semibold text-[var(--sq-ivory)] transition hover:bg-[var(--sq-dark-wine)] disabled:opacity-50">
          <Plus size={16} /> {saving ? 'Adding…' : 'Add task'}
        </button>
      </form>

      {error && <div role="alert" className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--sq-error)]/30 bg-[var(--sq-blush)]/35 px-3 py-2 text-xs font-medium text-[var(--sq-error)]"><AlertCircle size={15} />{error}</div>}

      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--sq-muted)]">
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> {isToday ? "Today's tasks" : 'Tasks for selected date'}</span>
        {!isToday && <span>Completion available on the due date</span>}
      </div>

      {loading ? (
        <div className="h-16 animate-pulse rounded-2xl bg-[var(--sq-ivory)]" />
      ) : todos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--sq-border-strong)] bg-[var(--sq-surface)]/65 px-4 py-7 text-center">
          <p className="font-display text-sm font-bold text-[var(--sq-burgundy)]">Nothing on your list yet.</p>
          <p className="mt-1 text-xs text-[var(--sq-muted)]">Add a task and earn coins when you complete it.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li key={todo.id} className="flex items-center gap-3 rounded-2xl border border-[var(--sq-border)] bg-[var(--sq-surface)]/75 p-3">
              <button type="button" onClick={() => toggleTodo(todo)} disabled={!isToday || busyId === todo.id} aria-label={todo.completed ? 'Task completed' : 'Complete task for 15 coins'} className="shrink-0 text-[var(--sq-burgundy)] disabled:cursor-not-allowed disabled:opacity-60">
                {todo.completed ? <Check size={19} className="rounded-full bg-[var(--sq-burgundy)] p-0.5 text-white" /> : <Circle size={19} />}
              </button>
              <span className={'min-w-0 flex-1 text-sm font-medium ' + (todo.completed ? 'text-[var(--sq-text-muted)] line-through' : 'text-[var(--sq-text)]')}>{todo.title}</span>
              {todo.completed && <span className="text-[10px] font-bold text-[var(--sq-sage)]">DONE</span>}
              <button type="button" onClick={() => removeTodo(todo.id)} disabled={busyId === todo.id} aria-label="Delete task" className="rounded-lg p-1.5 text-[var(--sq-muted)] transition hover:bg-[var(--sq-blush)]/50 hover:text-[var(--sq-error)] disabled:opacity-50"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
