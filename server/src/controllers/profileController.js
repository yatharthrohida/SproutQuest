import {
  getProfileByUserId,
  updateProfileByUserId,
} from '../services/profileService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateProfileUpdateInput } from '../utils/validation.js';

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await getProfileByUserId(req.userId);
  res.status(200).json({
    status: 'ok',
    profile,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateProfileUpdateInput(req.body);
  if (!isValid) {
    const err = new AppError('Validation failed.', 400, 'VALIDATION_ERROR');
    err.details = errors;
    throw err;
  }

  const profile = await updateProfileByUserId(req.userId, data);
  res.status(200).json({
    status: 'ok',
    profile,
  });
});
