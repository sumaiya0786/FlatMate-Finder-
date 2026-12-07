
import { api, session } from './client.js';

const unwrap = async (request) => {
  const response = await request;
  const body = response?.data;

  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }

  return body;
};

const compact = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );

// AUTH
export const auth = {
  login: (body) => unwrap(api.post('/auth/login', body)),

  register: (body) => unwrap(api.post('/auth/register', body)),

  refresh: (refreshToken) =>
    unwrap(api.post('/auth/refresh', { refreshToken })),

  logout: () =>
    unwrap(
      api.post('/auth/logout', {
        refreshToken: session.get()?.refreshToken,
      })
    ),

  googleExchange: (ticket) =>
    unwrap(
      api.post('/auth/oauth/exchange', null, {
        params: { ticket },
      })
    ),

  changePassword: (body) =>
    unwrap(api.post('/auth/change-password', body)),

  forgotPassword: (email) =>
    unwrap(api.post('/auth/forgot-password', { email })),

  verifyResetOtp: (email, otp) =>
    unwrap(api.post('/auth/verify-reset-otp', { email, otp })),

  resetPassword: (email, resetToken, newPassword) =>
    unwrap(
      api.post('/auth/reset-password', {
        email,
        resetToken,
        newPassword,
      })
    ),
};

// PROFILE
export const profile = {
  me: () => unwrap(api.get('/profile/me')),

  save: (body) => unwrap(api.put('/profile/me', body)),

  savePreferences: (body) =>
    unwrap(api.put('/profile/me/preferences', body)),

  saveRequirements: (body) =>
    unwrap(api.put('/profile/me/requirements', body)),

  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append('file', file);

    return unwrap(
      api.post('/profile/me/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  },

  get: (userId) => unwrap(api.get(`/profiles/${userId}`)),
};

// MATCHES AND SEARCH
export const matches = {
  list: (page = 0, size = 12) =>
    unwrap(api.get('/matches', { params: { page, size } })),

  get: (userId) => unwrap(api.get(`/matches/${userId}`)),

  search: (filters = {}, page = 0, size = 12) =>
    unwrap(
      api.get('/search', {
        params: compact({ ...filters, page, size }),
      })
    ),
};

// INTERESTS
export const interests = {
  send: (userId) => unwrap(api.post(`/interests/${userId}`)),

  sent: () => unwrap(api.get('/interests/sent')),

  received: () => unwrap(api.get('/interests/received')),

  connections: () => unwrap(api.get('/interests/connections')),

  accept: (interestId) =>
    unwrap(api.post(`/interests/${interestId}/accept`)),

  reject: (interestId) =>
    unwrap(api.post(`/interests/${interestId}/reject`)),
};

// SHORTLIST
export const shortlist = {
  list: () => unwrap(api.get('/shortlist')),

  add: (userId) => unwrap(api.post(`/shortlist/${userId}`)),

  remove: (userId) => unwrap(api.delete(`/shortlist/${userId}`)),
};

// SAFETY
export const safety = {
  blocked: () => unwrap(api.get('/blocks')),

  block: (userId) => unwrap(api.post(`/blocks/${userId}`)),

  unblock: (userId) => unwrap(api.delete(`/blocks/${userId}`)),

  report: (body) => unwrap(api.post('/reports', body)),
};

// CHAT
export const chat = {
  messages: (interestId, after) =>
    unwrap(
      api.get(`/chat/${interestId}/messages`, {
        params: compact({ after }),
      })
    ),

  send: (interestId, content) =>
    unwrap(
      api.post(`/chat/${interestId}/messages`, { content })
    ),
};

// AI
export const ai = {
  explain: (userId) =>
    unwrap(api.get(`/ai/explain/${userId}`)),

  search: (query) =>
    unwrap(api.post('/ai/search', { query })),

  generateBio: () =>
    unwrap(api.post('/ai/bio')),

  icebreakers: (userId) =>
    unwrap(api.get(`/ai/icebreakers/${userId}`)),
};

// ADMIN
export const admin = {
  stats: () => unwrap(api.get('/admin/stats')),

  reports: (status, page = 0, size = 20) =>
    unwrap(
      api.get('/admin/reports', {
        params: compact({ status, page, size }),
      })
    ),

  updateReport: (reportId, status) =>
    unwrap(
      api.patch(`/admin/reports/${reportId}`, { status })
    ),

  users: (q, page = 0, size = 20) =>
    unwrap(
      api.get('/admin/users', {
        params: compact({ q, page, size }),
      })
    ),

  setBlocked: (userId, blocked) =>
    unwrap(
      api.post(
        `/admin/users/${userId}/${blocked ? 'block' : 'unblock'}`
      )
    ),
};
