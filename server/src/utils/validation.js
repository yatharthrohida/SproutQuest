import { AppError } from './AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72; // bcryptjs silently truncates beyond 72 UTF-8 bytes

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function validateRegisterInput(body = {}) {
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2 || name.length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email is required.';
  } else if (email.length > 255 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  const passwordBytes = Buffer.byteLength(password, 'utf8');
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  } else if (passwordBytes > PASSWORD_MAX_BYTES) {
    errors.password = `Password must not exceed ${PASSWORD_MAX_BYTES} bytes.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, email, password },
  };
}

export function validateLoginInput(body = {}) {
  const errors = {};

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'Email is required.';
  } else if (email.length > 255 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  const passwordBytes = Buffer.byteLength(password, 'utf8');
  if (!password) {
    errors.password = 'Password is required.';
  } else if (passwordBytes > PASSWORD_MAX_BYTES) {
    errors.password = `Password must not exceed ${PASSWORD_MAX_BYTES} bytes.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { email, password },
  };
}

const ALLOWED_PROFILE_FIELDS = new Set(['name', 'onboardingCompleted']);

export function validateProfileUpdateInput(body) {
  const errors = {};
  const data = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      isValid: false,
      errors: { body: 'Request body must be a JSON object.' },
      data: {},
    };
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return {
      isValid: false,
      errors: { body: 'Provide at least one profile field to update.' },
      data: {},
    };
  }

  const unknownFields = keys.filter((key) => !ALLOWED_PROFILE_FIELDS.has(key));
  if (unknownFields.length > 0) {
    errors.fields = `Unsupported or disallowed field(s): ${unknownFields.join(', ')}.`;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    if (typeof body.name !== 'string') {
      errors.name = 'Name must be a string.';
    } else {
      const trimmed = body.name.trim();
      if (trimmed.length < 2 || trimmed.length > 120) {
        errors.name = 'Name must be between 2 and 120 characters.';
      } else {
        data.name = trimmed;
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'onboardingCompleted')) {
    if (typeof body.onboardingCompleted !== 'boolean') {
      errors.onboardingCompleted = 'onboardingCompleted must be a boolean.';
    } else {
      data.onboardingCompleted = body.onboardingCompleted;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0 && Object.keys(data).length > 0,
    errors,
    data,
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_HABIT_ICONS = new Set([
  'code',
  'droplets',
  'dumbbell',
  'music',
  'book-open',
  'wind',
  'sprout',
]);

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || !timeZone.trim()) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timeZone.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in the requested IANA timezone.
 * Falls back safely to 'UTC' when the timezone is missing or invalid.
 */
export function getTodayIsoDate(timeZone, now = new Date()) {
  const resolvedTimeZone = isValidTimeZone(timeZone) ? timeZone.trim() : 'UTC';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: resolvedTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  return `${year}-${month}-${day}`;
}

export function isTodayIsoDate(value, timeZone, now = new Date()) {
  return isValidIsoDate(value) && value === getTodayIsoDate(timeZone, now);
}

export function assertTodayIsoDate(value, timeZone, now = new Date()) {
  if (!isTodayIsoDate(value, timeZone, now)) {
    throw new AppError(
      'Habit completions can only be changed for today.',
      400,
      'INVALID_DATE'
    );
  }
  return value;
}

export function validateCreateHabitInput(body = {}) {
  const errors = {};
  const rawTitle = typeof body.title === 'string' ? body.title : body.name;
  const name = typeof rawTitle === 'string' ? rawTitle.trim() : '';

  if (!name) {
    errors.title = 'Habit title is required.';
  } else if (name.length > 120) {
    errors.title = 'Habit title must be 120 characters or fewer.';
  }

  const rawIcon = typeof body.icon === 'string' ? body.icon.trim() : 'sprout';
  const icon = ALLOWED_HABIT_ICONS.has(rawIcon) ? rawIcon : 'sprout';

  const target =
    typeof body.target === 'string' && body.target.trim()
      ? body.target.trim()
      : 'Daily';
  if (target.length > 100) {
    errors.target = 'Target must be 100 characters or fewer.';
  }

  const frequency =
    typeof body.frequency === 'string' && body.frequency.trim()
      ? body.frequency.trim().toLowerCase()
      : 'daily';
  if (frequency.length > 50) {
    errors.frequency = 'Frequency must be 50 characters or fewer.';
  }

  let growthPoints = 10;
  if (body.growthPoints !== undefined) {
    const parsed = Number(body.growthPoints);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      errors.growthPoints = 'Growth points must be an integer between 1 and 100.';
    } else {
      growthPoints = parsed;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { name, icon, target, frequency, growthPoints },
  };
}

export function validateUpdateHabitInput(body) {
  const errors = {};
  const data = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      isValid: false,
      errors: { body: 'Request body must be a JSON object.' },
      data: {},
    };
  }

  if (
    Object.prototype.hasOwnProperty.call(body, 'title') ||
    Object.prototype.hasOwnProperty.call(body, 'name')
  ) {
    const rawTitle = typeof body.title === 'string' ? body.title : body.name;
    const trimmed = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    if (!trimmed) {
      errors.title = 'Habit title cannot be empty.';
    } else if (trimmed.length > 120) {
      errors.title = 'Habit title must be 120 characters or fewer.';
    } else {
      data.name = trimmed;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'icon')) {
    const rawIcon = typeof body.icon === 'string' ? body.icon.trim() : '';
    if (!ALLOWED_HABIT_ICONS.has(rawIcon)) {
      errors.icon = 'Unsupported habit icon.';
    } else {
      data.icon = rawIcon;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'target')) {
    if (typeof body.target !== 'string') {
      errors.target = 'Target must be a string.';
    } else {
      const trimmed = body.target.trim();
      if (!trimmed || trimmed.length > 100) {
        errors.target = 'Target must be between 1 and 100 characters.';
      } else {
        data.target = trimmed;
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'frequency')) {
    if (typeof body.frequency !== 'string') {
      errors.frequency = 'Frequency must be a string.';
    } else {
      const trimmed = body.frequency.trim().toLowerCase();
      if (!trimmed || trimmed.length > 50) {
        errors.frequency = 'Frequency must be between 1 and 50 characters.';
      } else {
        data.frequency = trimmed;
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'growthPoints')) {
    const parsed = Number(body.growthPoints);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      errors.growthPoints = 'Growth points must be an integer between 1 and 100.';
    } else {
      data.growthPoints = parsed;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isActive')) {
    if (typeof body.isActive !== 'boolean') {
      errors.isActive = 'isActive must be a boolean.';
    } else {
      data.isActive = body.isActive;
    }
  }

  if (Object.keys(data).length === 0 && Object.keys(errors).length === 0) {
    errors.body = 'Provide at least one valid habit field to update.';
  }

  return {
    isValid: Object.keys(errors).length === 0 && Object.keys(data).length > 0,
    errors,
    data,
  };
}
