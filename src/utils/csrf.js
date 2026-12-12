import api from '../api/axios';

const CSRF_URL = '/accounts/csrf/';

let csrfPromise = null;
let csrfToken = null;

export function getCsrfToken() {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; csrftoken=`);
  if (parts.length === 2) {
    const cookieToken = parts.pop().split(';').shift()?.trim();
    if (cookieToken) {
      csrfToken = cookieToken;
      return cookieToken;
    }
  }

  return csrfToken;
}

export function setCsrfToken(token) {
  csrfToken = typeof token === 'string' && token.trim() ? token.trim() : null;
}

export function ensureCsrfToken({ forceRefresh = false } = {}) {
  if (forceRefresh) {
    clearCsrfState();
  } else {
    const existingToken = getCsrfToken();
    if (existingToken) {
      return Promise.resolve(existingToken);
    }

    if (csrfPromise) {
      return csrfPromise;
    }
  }

  csrfPromise = api
    .get(CSRF_URL, { withCredentials: true })
    .then((res) => {
      const token = res.data?.csrfToken || getCsrfToken();
      if (token) {
        setCsrfToken(token);
        return token;
      }
      throw new Error('CSRF token missing from response and csrftoken cookie');
    })
    .catch((err) => {
      csrfPromise = null;
      throw err;
    });

  return csrfPromise;
}

export function clearCsrfState() {
  csrfPromise = null;
  csrfToken = null;
}

export function isCsrfReady() {
  return !!getCsrfToken();
}