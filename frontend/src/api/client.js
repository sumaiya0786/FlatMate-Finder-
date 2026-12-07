
import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const STORAGE_KEY = 'flatmate.session';

export const oauthStartUrl = `${API_URL}/oauth2/authorization/google`;

export const session = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  },
  set(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* storage can be unavailable */
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to clear */
    }
  },
};

export const assetUrl = (path) => (path ? `${API_URL}${path}` : null);

export const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const current = session.get();
  if (current?.accessToken) {
    config.headers.Authorization = `Bearer ${current.accessToken}`;
  }
  return config;
});

let refreshInFlight = null;

async function refreshTokens() {
  const current = session.get();
  const { data } = await axios.post(
    `${API_URL}/api/auth/refresh`,
    { refreshToken: current.refreshToken }
  );
  session.set(data.data);
  return data.data;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !isAuthCall &&
      session.get()?.refreshToken
    ) {
      original._retried = true;

      try {
        refreshInFlight =
          refreshInFlight || refreshTokens().finally(() => {
            refreshInFlight = null;
          });

        const tokens = await refreshInFlight;
        original.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return api(original);
      } catch {
        session.clear();
        window.dispatchEvent(new Event('flatmate:signed-out'));
      }
    }

    return Promise.reject(error);
  }
);
