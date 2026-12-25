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
