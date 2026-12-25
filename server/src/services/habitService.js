import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

function toSafeHabit(row) {
  return {
    id: row.id,
    title: row.name,
    name: row.name,
    icon: row.icon,
    target: row.target,
    frequency: row.frequency,
    growthPoints: Number(row.growth_points),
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
  const ry = dt.getUTCFullYear();
  const rm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const rd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

function getMondayOfWeek(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  return addDaysUtc(isoDate, diff);
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export async function listHabitsForUser(userId, dateStr) {
  const { rows } = await query(
    `SELECT
       h.id,
       h.name,
       h.icon,
       h.target,
       h.frequency,
       h.growth_points,
       h.is_active,
       h.created_at,
       h.updated_at,
       (hc.id IS NOT NULL) AS completed,
       hc.created_at AS completed_at
     FROM habits h
     LEFT JOIN habit_completions hc
       ON hc.habit_id = h.id
      AND hc.user_id = $1
      AND hc.completion_date = $2::date
     WHERE h.user_id = $1
       AND h.is_active = TRUE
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
    [
      userId,
      input.name,
      input.icon,
      input.target,
      input.frequency,
      input.growthPoints,
    ]
  );

  return toSafeHabit({ ...rows[0], completed: false, completed_at: null });
}

/**
 * Idempotently imports habits for onboarding or legacy localStorage migration.
 * Skips any habit whose lowercased name already exists as an active habit for this user.
 */
export async function importHabitsForUser(userId, habitInputs) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: existingRows } = await client.query(
      `SELECT LOWER(name) AS lower_name
       FROM habits
       WHERE user_id = $1 AND is_active = TRUE`,
      [userId]
    );
    const existingNames = new Set(existingRows.map((r) => r.lower_name));

    const created = [];
    let skippedCount = 0;

    for (const input of habitInputs) {
      const key = input.name.toLowerCase();
      if (existingNames.has(key)) {
        skippedCount += 1;
        continue;
      }

      const { rows } = await client.query(
        `INSERT INTO habits (user_id, name, icon, target, frequency, growth_points)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, icon, target, frequency, growth_points, is_active, created_at, updated_at`,
        [
          userId,
          input.name,
          input.icon,
          input.target,
          input.frequency,
          input.growthPoints,
        ]
      );

      existingNames.add(key);
      created.push(
        toSafeHabit({ ...rows[0], completed: false, completed_at: null })
      );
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

  if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
    params.push(updates.name);
    setClauses.push(`name = $${params.length}`);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'icon')) {
    params.push(updates.icon);
    setClauses.push(`icon = $${params.length}`);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'target')) {
    params.push(updates.target);
    setClauses.push(`target = $${params.length}`);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'frequency')) {
    params.push(updates.frequency);
    setClauses.push(`frequency = $${params.length}`);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'growthPoints')) {
    params.push(updates.growthPoints);
    setClauses.push(`growth_points = $${params.length}`);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'isActive')) {
    params.push(updates.isActive);
    setClauses.push(`is_active = $${params.length}`);
  }

  params.push(habitId, userId);
  const idIdx = params.length - 1;
  const userIdx = params.length;

  const { rows } = await query(
    `UPDATE habits
     SET ${setClauses.join(', ')}
     WHERE id = $${idIdx} AND user_id = $${userIdx}
     RETURNING id, name, icon, target, frequency, growth_points, is_active, created_at, updated_at`,
    params
  );

  if (rows.length === 0) {
    throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  }

  return toSafeHabit({ ...rows[0], completed: false, completed_at: null });
}

export async function deleteHabit(userId, habitId) {
  // Soft-deactivate so historical completion records and growth points stay intact
  const { rows } = await query(
    `UPDATE habits
     SET is_active = FALSE
     WHERE id = $1 AND user_id = $2 AND is_active = TRUE
     RETURNING id`,
    [habitId, userId]
  );

  if (rows.length === 0) {
    throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  }

  return { id: rows[0].id };
}

export async function completeHabit(userId, habitId, completionDate) {
  const habitCheck = await query(
    `SELECT id, growth_points
     FROM habits
     WHERE id = $1 AND user_id = $2 AND is_active = TRUE
     LIMIT 1`,
    [habitId, userId]
  );

  if (habitCheck.rows.length === 0) {
    throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  }

  const points = Number(habitCheck.rows[0].growth_points);

  const insertResult = await query(
    `INSERT INTO habit_completions (habit_id, user_id, completion_date, status, growth_points_awarded)
     VALUES ($1, $2, $3::date, 'completed', $4)
     ON CONFLICT (habit_id, user_id, completion_date) DO NOTHING
     RETURNING id, habit_id, completion_date::text AS completion_date, status, growth_points_awarded, created_at`,
    [habitId, userId, completionDate, points]
  );

  if (insertResult.rows.length === 0) {
    return {
      alreadyCompleted: true,
      growthPointsAwarded: 0,
      completion: null,
    };
  }

  const row = insertResult.rows[0];
  return {
    alreadyCompleted: false,
    growthPointsAwarded: Number(row.growth_points_awarded),
    completion: {
      id: row.id,
      habitId: row.habit_id,
      date: row.completion_date,
      status: row.status,
      growthPointsAwarded: Number(row.growth_points_awarded),
      createdAt: row.created_at,
    },
  };
}

export async function undoHabitCompletion(userId, habitId, completionDate) {
  const habitCheck = await query(
    `SELECT id FROM habits WHERE id = $1 AND user_id = $2 LIMIT 1`,
    [habitId, userId]
  );

  if (habitCheck.rows.length === 0) {
    throw new AppError('Habit not found.', 404, 'HABIT_NOT_FOUND');
  }

  const { rowCount } = await query(
    `DELETE FROM habit_completions
     WHERE habit_id = $1 AND user_id = $2 AND completion_date = $3::date`,
    [habitId, userId, completionDate]
  );

  return { removed: rowCount > 0 };
}

export async function getHabitsProgress(userId, todayStr) {
  // 1. Total active habits for daily denominator
  const { rows: [habitCountRow] } = await query(
    `SELECT COUNT(*)::int AS active_count
     FROM habits
     WHERE user_id = $1 AND is_active = TRUE`,
    [userId]
  );
  const totalActiveHabits = habitCountRow?.active_count || 0;

  // 2. Total growth points from actual completion records
  const { rows: [pointsRow] } = await query(
    `SELECT COALESCE(SUM(growth_points_awarded), 0)::int AS total_points
     FROM habit_completions
     WHERE user_id = $1 AND status = 'completed'`,
    [userId]
  );
  const totalGrowthPoints = pointsRow?.total_points || 0;

  // 3. Today's completed count (for active habits)
  const { rows: [todayRow] } = await query(
    `SELECT COUNT(*)::int AS completed_today
     FROM habit_completions hc
     INNER JOIN habits h ON h.id = hc.habit_id
     WHERE hc.user_id = $1
       AND hc.completion_date = $2::date
       AND hc.status = 'completed'
       AND h.is_active = TRUE`,
    [userId, todayStr]
  );
  const completedToday = todayRow?.completed_today || 0;

  // 4. Current streak from distinct completion dates (consecutive days ending today or yesterday)
  const { rows: dateRows } = await query(
    `SELECT DISTINCT completion_date::text AS d
     FROM habit_completions
     WHERE user_id = $1
       AND status = 'completed'
       AND completion_date <= $2::date
     ORDER BY d DESC`,
    [userId, todayStr]
  );

  const dateSet = new Set(dateRows.map((r) => r.d));
  let currentStreak = 0;
  let cursor = dateSet.has(todayStr) ? todayStr : addDaysUtc(todayStr, -1);

  while (dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysUtc(cursor, -1);
  }

  // 5. Weekly activity (Mon–Sun containing todayStr)
  const mondayStr = getMondayOfWeek(todayStr);
  const sundayStr = addDaysUtc(mondayStr, 6);

  const { rows: weekRows } = await query(
    `SELECT completion_date::text AS d, COUNT(*)::int AS count
     FROM habit_completions hc
     WHERE hc.user_id = $1
       AND hc.status = 'completed'
       AND hc.completion_date BETWEEN $2::date AND $3::date
     GROUP BY completion_date`,
    [userId, mondayStr, sundayStr]
  );

  const weekCounts = new Map(weekRows.map((r) => [r.d, r.count]));
  const weeklyActivity = WEEKDAY_LABELS.map((dayLabel, idx) => {
    const date = addDaysUtc(mondayStr, idx);
    return {
      day: dayLabel,
      date,
      completed: weekCounts.get(date) || 0,
      total: totalActiveHabits,
      isToday: date === todayStr,
    };
  });

  return {
    date: todayStr,
    totalGrowthPoints,
    currentStreak,
    completedToday,
    totalActiveHabits,
    weeklyActivity,
  };
}
