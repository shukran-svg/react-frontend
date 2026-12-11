import api from '../api/axios';

const CSRF_URL = '/accounts/csrf/';

let csrfPromise = null;
let csrfToken = null;

export function getCsrfToken() {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; csrftoken=`);
  if (parts.length === 2) {
    return parts.pop().split(';').shift()?.trim() || null;
  }
  return null;
}

export function setCsrfToken(token) {
  csrfToken = token;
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
    .get(CSRF_URL)
    .then(() => {
      const token = getCsrfToken();
      if (token) {
        csrfToken = token;
        return token;
      }
      throw new Error('CSRF token not set after fetch');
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