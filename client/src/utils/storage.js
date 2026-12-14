const KEYS = {
  TOKEN: 'taskflow_token',
  USER: 'taskflow_user',
  GUEST: 'taskflow_guest_mode',
  THEME: 'taskflow_theme',
  TASKS_PREFIX: 'taskflow_tasks_',
};

export function safeGetItem(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function safeRemoveItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function getTasksStorageKey(userId) {
  return `${KEYS.TASKS_PREFIX}${userId || 'guest'}`;
}

export { KEYS };
