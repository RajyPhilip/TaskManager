import { KEYS, safeGetItem } from '../utils/storage';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const token = safeGetItem(KEYS.TOKEN, null);

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  requestRegisterOtp: (payload) =>
    request('/auth/register/request-otp', { method: 'POST', body: JSON.stringify(payload) }),
  verifyRegisterOtp: (payload) =>
    request('/auth/register/verify-otp', { method: 'POST', body: JSON.stringify(payload) }),
  requestPasswordResetOtp: (payload) =>
    request('/auth/forgot-password/request-otp', { method: 'POST', body: JSON.stringify(payload) }),
  resetPasswordWithOtp: (payload) =>
    request('/auth/forgot-password/reset', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
};

export const tasksApi = {
  getAll: () => request('/tasks'),
  create: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  clearCompleted: () => request('/tasks/completed', { method: 'DELETE' }),
};
