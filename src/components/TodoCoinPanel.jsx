import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, Circle, Plus, Trash2, AlertCircle } from 'lucide-react';
import { getLocalDateString, todosApi, walletApi } from '../services/api';

const inputClass = 'min-w-0 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface)] px-2.5 text-sm text-[var(--sq-text)] outline-none focus:border-[var(--sq-accent)]';

export default function TodoCoinPanel({ onBalanceChange }) {
  const [date, setDate] = useState(() => getLocalDateString());
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const [todoResult, walletResult] = await Promise.all([todosApi.list(date), walletApi.get()]);
    setTodos(todoResult.todos || []);
    onBalanceChange?.(walletResult.balance || 0);
  }, [date, onBalanceChange]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([todosApi.list(date), walletApi.get()])
      .then(([todoResult, walletResult]) => {
        if (!active) return;
        setTodos(todoResult.todos || []);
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
      if (!todo.completed && result.coinLimitReached) setError('Daily coin limit reached');
      if (result.coinsAwarded > 0) {
        const nextBalance = (await walletApi.get()).balance || 0;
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
    <section className="rounded-xl border border-[var(--sq-border)] bg-[var(--sq-surface)] p-3 shadow-[var(--sq-shadow-soft)] sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[var(--sq-text)]">One-time tasks</h2>
          <p className="mt-0.5 text-sm text-[var(--sq-muted)]">{completed} of {todos.length} done · +15 coins each</p>
        </div>
      </div>

      <form onSubmit={addTodo} className="mb-2.5 flex gap-1.5">
        <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="Add a task…" aria-label="Task title" className={inputClass + ' min-h-11 flex-1'} />
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass + ' min-h-11 w-[108px]'} aria-label="Task due date" />
        <button type="submit" disabled={saving || !title.trim()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-lg bg-[var(--sq-accent)] px-2.5 text-sm font-semibold text-[var(--sq-accent-contrast)] disabled:opacity-50">
          <Plus size={15} />{saving ? '…' : 'Add'}
        </button>
      </form>

      {error && <div role="alert" className="mb-2 flex items-start gap-2 rounded-lg border border-[var(--sq-error)]/30 bg-[var(--sq-surface-subtle)] px-3 py-2 text-sm text-[var(--sq-error)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</div>}

      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-[var(--sq-muted)]">
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{isToday ? "Today's tasks" : 'Selected date'}</span>
        {!isToday && <span>Complete on due date</span>}
      </div>

      {loading ? (
        <div className="h-12 animate-pulse rounded-lg bg-[var(--sq-surface-subtle)]" aria-busy="true" aria-label="Loading tasks" />
      ) : todos.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--sq-border)] px-3 py-4 text-center">
          <p className="text-sm font-semibold text-[var(--sq-text)]">Nothing on your list yet.</p>
          <p className="mt-1 text-sm text-[var(--sq-muted)]">Add a task and earn coins when you complete it.</p>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {todos.map((todo) => (
            <li key={todo.id} className="flex min-h-12 items-center gap-1.5 rounded-lg border border-[var(--sq-border)] bg-[var(--sq-surface)] px-1.5 py-1">
              <button type="button" onClick={() => toggleTodo(todo)} disabled={!isToday || busyId === todo.id} aria-label={todo.completed ? 'Undo task completion' : 'Complete task for 15 coins'} className="grid min-h-10 min-w-10 shrink-0 place-items-center rounded-lg text-[var(--sq-accent)] disabled:cursor-not-allowed disabled:opacity-60">
                {todo.completed ? <Check size={18} className="rounded-full bg-[var(--sq-accent)] p-0.5 text-white" /> : <Circle size={18} />}
              </button>
              <span className={'min-w-0 flex-1 truncate text-sm font-medium ' + (todo.completed ? 'text-[var(--sq-muted)] line-through' : 'text-[var(--sq-text)]')}>{todo.title}</span>
              <button type="button" onClick={() => removeTodo(todo.id)} disabled={busyId === todo.id} aria-label="Delete task" className="grid min-h-10 min-w-10 place-items-center rounded-lg text-[var(--sq-muted)] transition hover:bg-[var(--sq-surface-subtle)] hover:text-[var(--sq-error)] disabled:opacity-50"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
