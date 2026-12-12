import axios from 'axios';
import { getCsrfToken, ensureCsrfToken, clearCsrfState } from '../utils/csrf';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

const pendingRequests = [];
let isRefreshing = false;

function processQueue(error) {
  pendingRequests.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve();
    }
  });
  pendingRequests.length = 0;
}

function isCsrfFailure(error) {
  if (error.response?.status !== 403) {
    return false;
  }

  const responseBody = error.response.data;
  const message = typeof responseBody === 'string'
    ? responseBody
    : responseBody?.detail || responseBody?.error || '';

  return typeof message === 'string' && /csrf/i.test(message);
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    let token = getCsrfToken();

    if (!token) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          token = await ensureCsrfToken();
          processQueue(null);
        } catch (err) {
          processQueue(err);
          throw err;
        } finally {
          isRefreshing = false;
        }
      } else {
        await new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject });
        });
        token = getCsrfToken();
      }
    }

    if (token) {
      config.headers['X-CSRFToken'] = token;
    }
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isMutation = originalRequest && ['post', 'put', 'patch', 'delete'].includes((originalRequest.method || 'get').toLowerCase());

    if (
      isMutation &&
      isCsrfFailure(error) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      clearCsrfState();

      try {
        const token = await ensureCsrfToken({ forceRefresh: true });
        originalRequest.headers['X-CSRFToken'] = token;
        return api(originalRequest);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;