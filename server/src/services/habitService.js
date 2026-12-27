import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { awardCoins } from './coinService.js';

function toSafeHabit(row) {
  return {
    id: row.id,
    title: row.name,
    name: row.name,
    icon: row.icon,
    target: row.target,
    frequency: row.frequency,
    growthPoints: Number(row.growth_points),
    completionCount: Number(row.completion_count || 0),
    isActive: Boolean(row.is_active),
    completed: Boolean(row.completed),
    completedAt: row.completed_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function addDaysUtc(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function getMondayOfWeek(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  return addDaysUtc(isoDate, day === 0 ? -6 : 1 - day);
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function calculateCurrentStreak(completionDates, todayStr) {
  const dateSet = new Set(completionDates);
  let currentStreak = 0;
  let cursor = dateSet.has(todayStr) ? todayStr : addDaysUtc(todayStr, -1);

  while (dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysUtc(cursor, -1);
  }

  return currentStreak;
}

export async function listHabitsForUser(userId, dateStr) {
  const { rows } = await query(
    `SELECT h.id, h.name, h.icon, h.target, h.frequency, h.growth_points, h.is_active,
            h.created_at, h.updated_at,
            (hc.id IS NOT NULL) AS completed,
            hc.created_at AS completed_at,
            (SELECT COUNT(*)::int FROM habit_completions history
             WHERE history.habit_id = h.id AND history.user_id = $1 AND history.status = 'completed') AS completion_count
     FROM habits h
     LEFT JOIN habit_completions hc
       ON hc.habit_id = h.id AND hc.user_id = $1 AND hc.completion_date = $2::date
     WHERE h.user_id = $1 AND h.is_active = TRUE
     ORDER BY h.created_at ASC, h.id ASC`,
    [userId, dateStr]
  );
  return rows.map(toSafeHabit);
}

export async function createHabit(userId, input) {
  const { rows } = await query(
    `INSERT INTO habits (user_id, name, icon, target, frequency, growth_points)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, icon, target, frequency, growth_points, is_active, created_at, updated_at`,
    [userId, input.name, input.icon, input.target, input.frequency, input.growthPoints]
  );
  return toSafeHabit({ ...rows[0], completed: false, completed_at: null, completion_count: 0 });
}

export async function importHabitsForUser(userId, habitInputs) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: existingRows } = await client.query(
      `SELECT LOWER(name) AS lower_name FROM habits WHERE user_id = $1 AND is_active = TRUE`,
      [userId]
    );
    const existingNames = new Set(existingRows.map((row) => row.lower_name));
    const created = [];
    let skippedCount = 0;
    for (const input of habitInputs) {
      const key = input.name.toLowerCase();
      if (existingNames.has(key)) { skippedCount += 1; continue; }
      const { rows } = await client.query(
        `INSERT INTO habits (user_id, name, icon, target, frequency, growth_points)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, icon, target, frequency, growth_points, is_active, created_at, updated_at`,
        [userId, input.name, input.icon, input.target, input.frequency, input.growthPoints]
      );
      existingNames.add(key);
      created.push(toSafeHabit({ ...rows[0], completed: false, completed_at: null, completion_count: 0 }));
    }
    await client.query('COMMIT');
    return { created, skippedCount };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function updateHabit(userId, habitId, updates) {
  const setClauses = [];
  const params = [];
  if (Object.prototype.hasOwnProperty.call(updates, 'name')) { params.push(updates.name); setClauses.push(`name = $${params.length}`); }
  if (Object.prototype.hasOwnProperty.call(updates, 'icon')) { params.push(updates.icon); setClauses.push(`icon = $${params.length}`); }
  if (Object.prototype.hasOwnProperty.call(updates, 'target')) { params.push(updates.target); setClauses.push(`target = $${params.length}`); }
  if (Object.prototype.hasOwnProperty.call(updates, 'frequency')) { params.push(updates.frequency); setClauses.push(`frequency = $${params.length}`); }
  if (Object.prototype.hasOwnProperty.call(updates, 'growthPoints')) { params.push(updates.growthPoints); setClauses.push(`growth_points = $${params.length}`); }
  if (Object.prototype.hasOwnProperty.call(updates, 'isActive')) { params.push(updates.isActive); setClauses.push(`is_active = $${params.length}`); }
  params.push(habitId, userId);
  const idIdx = params.length - 1;
  const userIdx = params.length;
  const { rows } = await query(
    `UPDATE habits SET ${setClauses.join(', ')}
     WHERE id = $${idIdx} AND user_id = $${userIdx}
     RETURNING id, name, icon, target, frequency, growth_points, is_active, created_at, updated_at`,
    params
  );
  if (rows.length === 0) throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  return toSafeHabit({ ...rows[0], completed: false, completed_at: null, completion_count: 0 });
}

export async function deleteHabit(userId, habitId) {
  const { rows } = await query(
    `UPDATE habits SET is_active = FALSE
     WHERE id = $1 AND user_id = $2 AND is_active = TRUE RETURNING id`,
    [habitId, userId]
  );
  if (rows.length === 0) throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  return { id: rows[0].id };
}

export async function completeHabit(userId, habitId, completionDate, rewardEligible = false) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const habitCheck = await client.query(
      `SELECT id, growth_points FROM habits WHERE id = $1 AND user_id = $2 AND is_active = TRUE FOR UPDATE`,
      [habitId, userId]
    );
    if (!habitCheck.rowCount) throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
    const points = Number(habitCheck.rows[0].growth_points);
    const result = await client.query(
      `INSERT INTO habit_completions (habit_id, user_id, completion_date, status, growth_points_awarded)
       VALUES ($1, $2, $3::date, 'completed', $4)
       ON CONFLICT (habit_id, user_id, completion_date) DO NOTHING
       RETURNING id, habit_id, completion_date::text AS completion_date, status, growth_points_awarded, created_at`,
      [habitId, userId, completionDate, points]
    );
    if (!result.rowCount) {
      await client.query('COMMIT');
      return { alreadyCompleted: true, growthPointsAwarded: 0, coinsAwarded: 0, completion: null };
    }
    const coinReward = rewardEligible
      ? await awardCoins(client, userId, 'habit', `${habitId}:${completionDate}`, 10)
      : { amount: 0, limitReached: false };
    await client.query('COMMIT');
    const row = result.rows[0];
    return {
      alreadyCompleted: false,
      growthPointsAwarded: Number(row.growth_points_awarded),
      coinsAwarded: coinReward.amount,
      coinLimitReached: coinReward.limitReached,
      completion: { id: row.id, habitId: row.habit_id, date: row.completion_date, status: row.status, growthPointsAwarded: Number(row.growth_points_awarded), createdAt: row.created_at },
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function undoHabitCompletion(userId, habitId, completionDate) {
  const habitCheck = await query(`SELECT id FROM habits WHERE id = $1 AND user_id = $2 LIMIT 1`, [habitId, userId]);
  if (habitCheck.rows.length === 0) throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  const { rowCount } = await query(
    `DELETE FROM habit_completions WHERE habit_id = $1 AND user_id = $2 AND completion_date = $3::date`,
    [habitId, userId, completionDate]
  );
  return { removed: rowCount > 0 };
}

export async function getHabitsProgress(userId, todayStr, queryFn = query) {
  const { rows: [habitCountRow] } = await queryFn(
    `SELECT COUNT(*)::int AS active_count FROM habits WHERE user_id = $1 AND is_active = TRUE`,
    [userId]
  );
  const totalActiveHabits = habitCountRow?.active_count || 0;

  const { rows: [pointsRow] } = await queryFn(
    `SELECT COALESCE(SUM(growth_points_awarded), 0)::int AS total_points
     FROM habit_completions WHERE user_id = $1 AND status = 'completed'`,
    [userId]
  );
  const totalGrowthPoints = pointsRow?.total_points || 0;

  const { rows: [todayRow] } = await queryFn(
    `SELECT COUNT(*)::int AS completed_today
     FROM habit_completions hc INNER JOIN habits h ON h.id = hc.habit_id
     WHERE hc.user_id = $1 AND hc.completion_date = $2::date
       AND hc.status = 'completed' AND h.is_active = TRUE`,
    [userId, todayStr]
  );
  const completedToday = todayRow?.completed_today || 0;

  const { rows: dateRows } = await queryFn(
    `SELECT DISTINCT completion_date::text AS d FROM habit_completions
     WHERE user_id = $1 AND status = 'completed' AND completion_date <= $2::date ORDER BY d DESC`,
    [userId, todayStr]
  );
  const currentStreak = calculateCurrentStreak(
    dateRows.map((row) => row.d),
    todayStr
  );

  const mondayStr = getMondayOfWeek(todayStr);
  const sundayStr = addDaysUtc(mondayStr, 6);
  const { rows: weekRows } = await queryFn(
    `SELECT hc.completion_date::text AS d, COUNT(*)::int AS count
     FROM habit_completions hc
     WHERE hc.user_id = $1 AND hc.status = 'completed'
       AND hc.completion_date BETWEEN $2::date AND $3::date
       AND hc.completion_date <= $4::date
       AND (
         hc.completion_date < $4::date
         OR EXISTS (
           SELECT 1 FROM habits h
           WHERE h.id = hc.habit_id AND h.user_id = $1 AND h.is_active = TRUE
         )
       )
     GROUP BY hc.completion_date`,
    [userId, mondayStr, sundayStr, todayStr]
  );
  const weekCounts = new Map(weekRows.map((row) => [row.d, Number(row.count) || 0]));
  const weeklyActivity = WEEKDAY_LABELS.map((day, index) => {
    const date = addDaysUtc(mondayStr, index);
    const completed = weekCounts.get(date) || 0;
    const total = date < todayStr
      ? Math.max(totalActiveHabits, completed)
      : totalActiveHabits;
    return { day, date, completed, total, isToday: date === todayStr };
  });

  const yearStartStr = `${todayStr.slice(0, 4)}-01-01`;
  const { rows: activityRows } = await queryFn(
    `SELECT completion_date::text AS date, COUNT(*)::int AS completed
     FROM habit_completions
     WHERE user_id = $1 AND status = 'completed'
       AND completion_date BETWEEN $2::date AND $3::date
     GROUP BY completion_date
     ORDER BY completion_date ASC`,
    [userId, yearStartStr, todayStr]
  );
  const dailyActivity = activityRows.map((row) => ({
    date: row.date,
    completed: Number(row.completed) || 0,
  }));

  return { date: todayStr, totalGrowthPoints, currentStreak, completedToday, totalActiveHabits, weeklyActivity, dailyActivity };
}
