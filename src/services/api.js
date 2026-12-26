const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = RAW_API_URL
  ? RAW_API_URL.endsWith('/api')
    ? RAW_API_URL
    : `${RAW_API_URL}/api`
  : '/api';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Fetches a fresh CSRF token from GET /api/auth/csrf.
 * The backend also sets the matching `sq_csrf` cookie.
 */
export async function fetchCsrfToken() {
  let response;
  try {
    response = await fetch(`${API_BASE}/auth/csrf`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the SproutQuest server. Make sure the backend is running.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  const data = await parseJsonSafe(response);
  if (!response.ok || !data?.csrfToken) {
    throw new ApiError(
      data?.message || 'Could not obtain security token. Please try again.',
      { status: response.status, code: data?.code || 'CSRF_FETCH_FAILED' }
    );
  }

  return data.csrfToken;
}

export function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

/**
 * Sends a credentialed JSON request to the SproutQuest backend API.
 * Automatically obtains and sends X-CSRF-Token when `requiresCsrf` is true.
 */
export async function apiRequest(
  path,
  { method = 'GET', body, requiresCsrf = false } = {}
) {
  const headers = {
    Accept: 'application/json',
  };

  const timeZone = getBrowserTimeZone();
  if (timeZone) {
    headers['X-Time-Zone'] = timeZone;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requiresCsrf) {
    const csrfToken = await fetchCsrfToken();
    headers['X-CSRF-Token'] = csrfToken;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the SproutQuest server. Make sure the backend is running.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new ApiError(data?.message || 'Request failed. Please try again.', {
      status: response.status,
      code: data?.code || 'REQUEST_FAILED',
      errors: data?.errors || null,
    });
  }

  return data;
}

export const authApi = {
  getMe() {
    return apiRequest('/auth/me', { method: 'GET' });
  },
  register({ name, email, password }) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
      requiresCsrf: true,
    });
  },
  login({ email, password }) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      requiresCsrf: true,
    });
  },
  logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
      requiresCsrf: true,
    });
  },
};

export const profileApi = {
  getProfile() {
    return apiRequest('/profile', { method: 'GET' });
  },
  updateProfile(updates) {
    return apiRequest('/profile', {
      method: 'PATCH',
      body: updates,
      requiresCsrf: true,
    });
  },
};

/**
 * Returns today's date in YYYY-MM-DD format using the user's local timezone
 * so completions stay consistent across timezones.
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const todosApi = {
  list(date = getLocalDateString()) {
    return apiRequest(`/todos?date=${encodeURIComponent(date)}`, { method: 'GET' });
  },
  create({ title, date = getLocalDateString() }) {
    return apiRequest('/todos', {
      method: 'POST',
      body: { title, date },
      requiresCsrf: true,
    });
  },
  setCompleted(todoId, completed) {
    return apiRequest(`/todos/${encodeURIComponent(todoId)}/completion`, {
      method: 'PATCH',
      body: { completed },
      requiresCsrf: true,
    });
  },
  remove(todoId) {
    return apiRequest(`/todos/${encodeURIComponent(todoId)}`, {
      method: 'DELETE',
      requiresCsrf: true,
    });
  },
};

export const walletApi = {
  get() {
    return apiRequest('/wallet', { method: 'GET' });
  },
};

export const flowersApi = {
  list() {
    return apiRequest('/flowers', { method: 'GET' });
  },
  purchase(flowerId) {
    return apiRequest(`/flowers/${encodeURIComponent(flowerId)}/purchase`, {
      method: 'POST',
      requiresCsrf: true,
    });
  },
};

export const gardenApi = {
  list() {
    return apiRequest('/garden/plants', { method: 'GET' });
  },
  plant(flowerId, x = 50, y = 50) {
    return apiRequest('/garden/plants', { method: 'POST', body: { flowerId, x, y }, requiresCsrf: true });
  },
  move(plantId, x, y) {
    return apiRequest(`/garden/plants/${encodeURIComponent(plantId)}`, { method: 'PATCH', body: { x, y }, requiresCsrf: true });
  },
  uproot(plantId) {
    return apiRequest(`/garden/plants/${encodeURIComponent(plantId)}`, { method: 'DELETE', requiresCsrf: true });
  },
};

export const habitsApi = {
  list(date = getLocalDateString()) {
    return apiRequest(`/habits?date=${encodeURIComponent(date)}`, {
      method: 'GET',
    });
  },
  getProgress(date = getLocalDateString()) {
    return apiRequest(`/habits/progress?date=${encodeURIComponent(date)}`, {
      method: 'GET',
    });
  },
  create(payload) {
    return apiRequest('/habits', {
      method: 'POST',
      body: payload,
      requiresCsrf: true,
    });
  },
  importHabits(habits) {
    return apiRequest('/habits/import', {
      method: 'POST',
      body: { habits },
      requiresCsrf: true,
    });
  },
  update(habitId, updates) {
    return apiRequest(`/habits/${encodeURIComponent(habitId)}`, {
      method: 'PATCH',
      body: updates,
      requiresCsrf: true,
    });
  },
  remove(habitId) {
    return apiRequest(`/habits/${encodeURIComponent(habitId)}`, {
      method: 'DELETE',
      requiresCsrf: true,
    });
  },
  complete(habitId, date = getLocalDateString()) {
    return apiRequest(`/habits/${encodeURIComponent(habitId)}/completions`, {
      method: 'POST',
      body: { date },
      requiresCsrf: true,
    });
  },
  undoCompletion(habitId, date = getLocalDateString()) {
    return apiRequest(
      `/habits/${encodeURIComponent(habitId)}/completions/${encodeURIComponent(date)}`,
      {
        method: 'DELETE',
        requiresCsrf: true,
      }
    );
  },
};
