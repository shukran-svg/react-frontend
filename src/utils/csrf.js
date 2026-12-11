import api from '../api/axios';

const CSRF_URL = '/accounts/csrf/';

let csrfPromise = null;
let csrfToken = null;

export function getCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  const value = `; ${document.cookie}`;
  const parts = value.split(`; csrftoken=`);
  if (parts.length === 2) {
    csrfToken = parts.pop().split(';').shift()?.trim() || null;
    return csrfToken;
  }
  return null;
}

export function setCsrfToken(token) {
  csrfToken = typeof token === 'string' && token.trim() ? token.trim() : null;
}

export function ensureCsrfToken() {
  if (csrfPromise) {
    return csrfPromise;
  }

  const existingToken = getCsrfToken();
  if (existingToken) {
    csrfToken = existingToken;
    return Promise.resolve(existingToken);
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