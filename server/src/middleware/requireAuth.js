import { AppError } from '../utils/AppError.js';

/**
 * Reusable middleware that requires a valid authenticated session.
 * Attaches `req.userId` for downstream handlers.
 */
export function requireAuth(req, _res, next) {
  if (!req.session || !req.session.userId) {
    return next(
      new AppError('Authentication required.', 401, 'UNAUTHORIZED')
    );
  }

  req.userId = req.session.userId;
  return next();
}
