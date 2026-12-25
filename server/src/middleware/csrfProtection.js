import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const CSRF_COOKIE_NAME = 'sq_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

function parseCookieHeader(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function getRequestOrigin(req) {
  const originHeader = req.get('origin');
  if (originHeader) return originHeader;

  const refererHeader = req.get('referer');
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Issues a CSRF token cookie and returns the token for double-submit verification.
 */
export function issueCsrfToken(req, res) {
  const token = crypto.randomBytes(32).toString('hex');

  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
  });

  res.status(200).json({ csrfToken: token });
}

/**
 * Validates Origin/Referer (when present) and double-submit CSRF token
 * for state-changing authentication endpoints.
 */
export function requireCsrf(req, _res, next) {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }

  // 1. Reject cross-origin requests if Origin or Referer is present
  const requestOrigin = getRequestOrigin(req);
  if (requestOrigin && !env.allowedOrigins.includes(requestOrigin)) {
    return next(
      new AppError(
        'Cross-origin request blocked by CSRF protection.',
        403,
        'CSRF_INVALID_ORIGIN'
      )
    );
  }

  // 2. Verify double-submit CSRF token (cookie must match X-CSRF-Token header)
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken) {
    return next(
      new AppError(
        'Missing CSRF token. Fetch one from GET /api/auth/csrf and send it in the X-CSRF-Token header.',
        403,
        'CSRF_TOKEN_MISSING'
      )
    );
  }

  const cookieBuf = Buffer.from(cookieToken, 'utf8');
  const headerBuf = Buffer.from(headerToken, 'utf8');

  if (
    cookieBuf.length !== headerBuf.length ||
    !crypto.timingSafeEqual(cookieBuf, headerBuf)
  ) {
    return next(
      new AppError('Invalid CSRF token.', 403, 'CSRF_TOKEN_INVALID')
    );
  }

  return next();
}
