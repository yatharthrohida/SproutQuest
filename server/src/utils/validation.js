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
