import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      'NOT_FOUND'
    )
  );
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const statusCode = Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const code = err.code || 'INTERNAL_ERROR';
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error(`[error] ${code}:`, err.message);
  }

  const payload = {
    status: 'error',
    code,
    message:
      isServerError && env.isProduction
        ? 'An unexpected server error occurred.'
        : isServerError
        ? 'Internal server error.'
        : err.message || 'Request failed.',
  };

  if (err.details && !isServerError) {
    payload.errors = err.details;
  }

  res.status(statusCode).json(payload);
}
