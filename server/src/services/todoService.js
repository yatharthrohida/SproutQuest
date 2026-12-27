import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { awardCoins } from './coinService.js';

const TODO_REWARD = 15;
const fields = 'id, title, task_date::text AS date, completed_at, created_at, updated_at';
function toTodo(row) {
  return { id: row.id, title: row.title, date: row.date, completed: Boolean(row.completed_at),
    completedAt: row.completed_at, createdAt: row.created_at, updatedAt: row.updated_at };
}
export async function listTodos(userId, date) {
  const { rows } = await query(`SELECT ${fields} FROM todos WHERE user_id = $1 AND task_date = $2::date ORDER BY created_at, id`, [userId, date]);
  return rows.map(toTodo);
}
export async function createTodo(userId, title, date) {
  const { rows } = await query(`INSERT INTO todos (user_id, title, task_date) VALUES ($1, $2, $3::date) RETURNING ${fields}`, [userId, title, date]);
  return toTodo(rows[0]);
}
export async function updateTodo(userId, id, title, date) {
  const { rows } = await query(
    `UPDATE todos SET title = COALESCE($3, title), task_date = COALESCE($4::date, task_date), updated_at = NOW()
     WHERE user_id = $1 AND id = $2 AND completed_at IS NULL RETURNING ${fields}`, [userId, id, title, date]
  );
  if (!rows.length) throw new AppError('Todo not found or already completed.', 404, 'TODO_NOT_FOUND');
  return toTodo(rows[0]);
}
export async function deleteTodo(userId, id) {
  const { rowCount } = await query('DELETE FROM todos WHERE user_id = $1 AND id = $2', [userId, id]);
  if (!rowCount) throw new AppError('Todo not found.', 404, 'TODO_NOT_FOUND');
}
export async function setTodoCompletion(userId, id, completed, today) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(`SELECT ${fields} FROM todos WHERE user_id = $1 AND id = $2 FOR UPDATE`, [userId, id]);
    if (!rows.length) throw new AppError('Todo not found.', 404, 'TODO_NOT_FOUND');
    const todo = rows[0];
    if (completed && todo.date !== today) throw new AppError('Only today\'s todos can be completed.', 400, 'INVALID_DATE');
    let coinReward = { amount: 0, limitReached: false };
    let updated = todo;
    if (Boolean(todo.completed_at) !== completed) {
      const result = await client.query(
        `UPDATE todos SET completed_at = CASE WHEN $3 THEN NOW() ELSE NULL END, updated_at = NOW()
         WHERE user_id = $1 AND id = $2 RETURNING ${fields}`, [userId, id, completed]
      );
      updated = result.rows[0];
      if (completed) coinReward = await awardCoins(client, userId, 'todo', id, TODO_REWARD);
    }
    await client.query('COMMIT');
    return { todo: toTodo(updated), coinsAwarded: coinReward.amount, coinLimitReached: coinReward.limitReached };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
