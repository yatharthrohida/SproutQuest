import {
  getClearCookieOptions,
  SESSION_COOKIE_NAME,
} from '../config/session.js';
import {
  getUserById,
  registerUser,
  verifyLoginCredentials,
} from '../services/authService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  validateLoginInput,
  validateRegisterInput,
} from '../utils/validation.js';

function regenerateAndSaveSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenErr) => {
      if (regenErr) return reject(regenErr);

      req.session.userId = userId;
      req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        return resolve();
      });
    });
  });
}

function destroySession(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    req.session.destroy((err) => {
      if (err) return reject(err);
      return resolve();
    });
  });
}

export const register = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateRegisterInput(req.body);
  if (!isValid) {
    const err = new AppError('Validation failed.', 400, 'VALIDATION_ERROR');
    err.details = errors;
    throw err;
  }

  const user = await registerUser(data);
  await regenerateAndSaveSession(req, user.id);

  res.status(201).json({
    status: 'ok',
    user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateLoginInput(req.body);
  if (!isValid) {
    const err = new AppError('Validation failed.', 400, 'VALIDATION_ERROR');
    err.details = errors;
    throw err;
  }

  const user = await verifyLoginCredentials(data);
  await regenerateAndSaveSession(req, user.id);

  res.status(200).json({
    status: 'ok',
    user,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await getUserById(req.userId);
  if (!user) {
    throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  res.status(200).json({
    status: 'ok',
    user,
  });
});

export const logout = asyncHandler(async (req, res) => {
  await destroySession(req);
  res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());

  res.status(200).json({
    status: 'ok',
    message: 'Logged out successfully.',
  });
});
