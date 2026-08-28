// api/index.js — Centralized API client
// All API calls go through this module. The base URL is proxied by Vite
// in development, so we use relative paths.

const API_BASE = '/api';

function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = localStorage.getItem('archive_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

function getAuthHeaders() {
  const headers = {};
  const token = localStorage.getItem('archive_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) =>
    fetch(`${API_BASE}/auth/signup`, {
      method: 'POST', headers: getHeaders(false), body: JSON.stringify(data)
    }).then(handleResponse),

  login: (data) =>
    fetch(`${API_BASE}/auth/login`, {
      method: 'POST', headers: getHeaders(false), body: JSON.stringify(data)
    }).then(handleResponse),

  me: () =>
    fetch(`${API_BASE}/auth/me`, { headers: getHeaders() }).then(handleResponse),
};

// ── Pins ──────────────────────────────────────────────────────────────
export const pinsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/pins?${qs}`, { headers: getHeaders() }).then(handleResponse);
  },

  getById: (id) =>
    fetch(`${API_BASE}/pins/${id}`, { headers: getHeaders() }).then(handleResponse),

  create: (formData) =>
    fetch(`${API_BASE}/pins`, {
      method: 'POST',
      headers: getAuthHeaders(), // No Content-Type for multipart
      body: formData
    }).then(handleResponse),

  save: (pinId, boardId) =>
    fetch(`${API_BASE}/pins/${pinId}/save`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify({ board_id: boardId })
    }).then(handleResponse),

  unsave: (pinId, boardId) =>
    fetch(`${API_BASE}/pins/${pinId}/save`, {
      method: 'DELETE', headers: getHeaders(), body: JSON.stringify({ board_id: boardId })
    }).then(handleResponse),

  addComment: (pinId, text) =>
    fetch(`${API_BASE}/pins/${pinId}/comments`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify({ text })
    }).then(handleResponse),

  delete: (id) =>
    fetch(`${API_BASE}/pins/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),
};

// ── Boards ────────────────────────────────────────────────────────────
export const boardsAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/boards?${qs}`, { headers: getHeaders() }).then(handleResponse);
  },

  getById: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/boards/${id}?${qs}`, { headers: getHeaders() }).then(handleResponse);
  },

  create: (data) =>
    fetch(`${API_BASE}/boards`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify(data)
    }).then(handleResponse),

  update: (id, data) =>
    fetch(`${API_BASE}/boards/${id}`, {
      method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
    }).then(handleResponse),

  delete: (id) =>
    fetch(`${API_BASE}/boards/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),
};

// ── Users ─────────────────────────────────────────────────────────────
export const usersAPI = {
  getById: (id) =>
    fetch(`${API_BASE}/users/${id}`, { headers: getHeaders() }).then(handleResponse),

  getPins: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/users/${id}/pins?${qs}`, { headers: getHeaders() }).then(handleResponse);
  },

  getBoards: (id) =>
    fetch(`${API_BASE}/users/${id}/boards`, { headers: getHeaders() }).then(handleResponse),

  follow: (id) =>
    fetch(`${API_BASE}/users/${id}/follow`, { method: 'POST', headers: getHeaders() }).then(handleResponse),

  unfollow: (id) =>
    fetch(`${API_BASE}/users/${id}/follow`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  updateProfile: (data) =>
    fetch(`${API_BASE}/users/me`, {
      method: 'PUT', headers: getHeaders(), body: JSON.stringify(data)
    }).then(handleResponse),
};
