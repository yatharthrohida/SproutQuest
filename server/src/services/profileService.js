import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

function toSafeProfile(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getProfileByUserId(userId) {
  const { rows } = await query(
    `SELECT id, name, email, onboarding_completed, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  if (rows.length === 0) {
    throw new AppError('User profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  return toSafeProfile(rows[0]);
}

export async function updateProfileByUserId(userId, updates) {
  const setClauses = [];
  const params = [];

  if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
    params.push(updates.name);
    setClauses.push(`name = $${params.length}`);
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'onboardingCompleted')) {
    params.push(updates.onboardingCompleted);
    setClauses.push(`onboarding_completed = $${params.length}`);
  }

  params.push(userId);
  const userIdParamIndex = params.length;

  const { rows } = await query(
    `UPDATE users
     SET ${setClauses.join(', ')}
     WHERE id = $${userIdParamIndex}
     RETURNING id, name, email, onboarding_completed, created_at, updated_at`,
    params
  );

  if (rows.length === 0) {
    throw new AppError('User profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  return toSafeProfile(rows[0]);
}
