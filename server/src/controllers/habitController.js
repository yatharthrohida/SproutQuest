import {
  completeHabit,
  createHabit,
  deleteHabit,
  getHabitsProgress,
  importHabitsForUser,
  listHabitsForUser,
  undoHabitCompletion,
  updateHabit,
} from '../services/habitService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getTodayIsoDate,
  isValidIsoDate,
  isValidUuid,
  validateCreateHabitInput,
  validateUpdateHabitInput,
} from '../utils/validation.js';

function resolveDate(rawDate, req) {
  if (!rawDate) {
    return getTodayIsoDate(req?.get('X-Time-Zone'));
  }
  if (!isValidIsoDate(rawDate)) {
    throw new AppError(
      'Invalid date format. Expected YYYY-MM-DD.',
      400,
      'INVALID_DATE'
    );
  }
  return rawDate;
}

function assertTodayDate(dateStr, req) {
  const today = getTodayIsoDate(req?.get('X-Time-Zone'));
  if (dateStr !== today) {
    throw new AppError(
      'Habit completions can only be changed for today.',
      400,
      'INVALID_DATE'
    );
  }
}

function assertValidHabitId(habitId) {
  if (!isValidUuid(habitId)) {
    throw new AppError('Invalid habit ID.', 400, 'INVALID_HABIT_ID');
  }
}

export const getHabits = asyncHandler(async (req, res) => {
  const dateStr = resolveDate(req.query.date, req);
  const habits = await listHabitsForUser(req.userId, dateStr);
  res.status(200).json({
    status: 'ok',
    date: dateStr,
    habits,
  });
});

export const getProgress = asyncHandler(async (req, res) => {
  const dateStr = resolveDate(req.query.date, req);
  const progress = await getHabitsProgress(req.userId, dateStr);
  res.status(200).json({
    status: 'ok',
    progress,
  });
});

export const addHabit = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateCreateHabitInput(req.body);
  if (!isValid) {
    const err = new AppError('Validation failed.', 400, 'VALIDATION_ERROR');
    err.details = errors;
    throw err;
  }

  const habit = await createHabit(req.userId, data);
  res.status(201).json({
    status: 'ok',
    habit,
  });
});

export const importHabits = asyncHandler(async (req, res) => {
  const rawHabits = req.body?.habits;
  if (!Array.isArray(rawHabits) || rawHabits.length === 0) {
    throw new AppError(
      'Provide a non-empty habits array to import.',
      400,
      'VALIDATION_ERROR'
    );
  }

  if (rawHabits.length > 25) {
    throw new AppError(
      'You can import up to 25 habits at once.',
      400,
      'VALIDATION_ERROR'
    );
  }

  const validated = [];
  for (let i = 0; i < rawHabits.length; i += 1) {
    const { isValid, errors, data } = validateCreateHabitInput(rawHabits[i]);
    if (!isValid) {
      const err = new AppError(
        `Invalid habit at index ${i}.`,
        400,
        'VALIDATION_ERROR'
      );
      err.details = errors;
      throw err;
    }
    validated.push(data);
  }

  const result = await importHabitsForUser(req.userId, validated);
  res.status(201).json({
    status: 'ok',
    created: result.created,
    skippedCount: result.skippedCount,
  });
});

export const editHabit = asyncHandler(async (req, res) => {
  assertValidHabitId(req.params.id);

  const { isValid, errors, data } = validateUpdateHabitInput(req.body);
  if (!isValid) {
    const err = new AppError('Validation failed.', 400, 'VALIDATION_ERROR');
    err.details = errors;
    throw err;
  }

  const habit = await updateHabit(req.userId, req.params.id, data);
  res.status(200).json({
    status: 'ok',
    habit,
  });
});

export const removeHabit = asyncHandler(async (req, res) => {
  assertValidHabitId(req.params.id);
  const removed = await deleteHabit(req.userId, req.params.id);
  res.status(200).json({
    status: 'ok',
    id: removed.id,
  });
});

export const markHabitComplete = asyncHandler(async (req, res) => {
  assertValidHabitId(req.params.id);
  const dateStr = resolveDate(req.body?.date, req);
  assertTodayDate(dateStr, req);
  const result = await completeHabit(req.userId, req.params.id, dateStr, true);

  res.status(result.alreadyCompleted ? 200 : 201).json({
    status: 'ok',
    ...result,
  });
});

export const removeHabitCompletion = asyncHandler(async (req, res) => {
  assertValidHabitId(req.params.id);
  const dateStr = resolveDate(req.params.date, req);
  assertTodayDate(dateStr, req);
  const result = await undoHabitCompletion(req.userId, req.params.id, dateStr);

  res.status(200).json({
    status: 'ok',
    ...result,
  });
});
