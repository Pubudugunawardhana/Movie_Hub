import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
export const AUTH_STORAGE_KEY = 'userInfo';
export const SESSION_EXPIRED_EVENT = 'auth:session-expired';

// Generous timeout: the free-tier API can take up to a minute to wake up
const api = axios.create({ baseURL: API_URL, timeout: 90000 });

export const getStoredAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
};

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = getStoredAuth()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If an authenticated request is rejected, the session is no longer valid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const hadToken = Boolean(error.config?.headers?.Authorization);
    if (hadToken && (status === 401 || (status === 403 && /deactivated/i.test(error.response?.data?.message || '')))) {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: error.response?.data?.message }));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.code === 'ECONNABORTED') return 'The server is waking up (free hosting). Please try again in a few seconds.';
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Please check your connection and try again.';
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;
