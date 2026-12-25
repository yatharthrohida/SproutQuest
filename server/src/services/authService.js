import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const BCRYPT_SALT_ROUNDS = 12;

function toSafeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function registerUser({ name, email, password }) {
  // Explicit duplicate check before hashing to fail fast
  const existing = await query(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
    [email]
  );

  if (existing.rowCount > 0) {
    throw new AppError(
      'An account with this email already exists.',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, onboarding_completed, created_at, updated_at`,
      [name, email, passwordHash]
    );

    return toSafeUser(rows[0]);
  } catch (err) {
    // Guard against concurrent duplicate registrations
    if (err.code === '23505') {
      throw new AppError(
        'An account with this email already exists.',
        409,
        'EMAIL_ALREADY_EXISTS'
      );
    }
    throw err;
  }
}

export async function verifyLoginCredentials({ email, password }) {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, onboarding_completed, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );

  const user = rows[0];
  if (!user) {
    throw new AppError(
      'Invalid email or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError(
      'Invalid email or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  return toSafeUser(user);
}

export async function getUserById(userId) {
  const { rows } = await query(
    `SELECT id, name, email, onboarding_completed, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  if (rows.length === 0) {
    return null;
  }

  return toSafeUser(rows[0]);
}
