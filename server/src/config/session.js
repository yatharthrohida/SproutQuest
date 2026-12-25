import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from './db.js';
import { env } from './env.js';

const PgSession = connectPgSimple(session);

export const SESSION_COOKIE_NAME = 'sq_sid';
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Shared cookie configuration used for both creating and clearing the session cookie.
 *
 * Cross-site deployment note:
 * For same-site deployments, `sameSite: 'lax'` is recommended.
 * If frontend (Vercel) and backend (Render) live on different registrable domains
 * in production, cookies require `sameSite: 'none'`, `secure: true`, credentialed CORS,
 * and strict CSRF protection (already enforced by csrfProtection.js).
 */
export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function getClearCookieOptions() {
  const { httpOnly, secure, sameSite, path } = getSessionCookieOptions();
  return { httpOnly, secure, sameSite, path };
}

export function createSessionMiddleware() {
  if (!pool) {
    throw new Error(
      'Cannot initialize PostgreSQL session store without DATABASE_URL.'
    );
  }

  const secret = env.sessionSecret || 'dev-only-unconfigured-secret-change-me';

  const store = new PgSession({
    pool,
    tableName: 'session',
    createTableIfMissing: false,
    pruneSessionInterval: 60 * 15, // prune expired sessions every 15 minutes
  });

  return session({
    name: SESSION_COOKIE_NAME,
    store,
    secret,
    resave: false,
    saveUninitialized: false,
    proxy: env.isProduction,
    cookie: getSessionCookieOptions(),
  });
}
