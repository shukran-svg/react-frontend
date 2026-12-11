# Frontend CSRF Handling Improvements Plan

## Problem
The React frontend experiences CSRF failures when communicating with the Django backend (cross-origin: Vercel → Render). The Django backend returns "CSRF cookie not set" errors on POST requests.

## Current State
- `src/api/axios.js`: Uses `withCredentials: true`, reads `csrftoken` cookie, sends `X-CSRFToken` header
- `src/context/AuthContext.jsx`: Calls `/accounts/csrf/` on init, but doesn't await it before login/register
- Login/Register forms: Basic error handling, no CSRF-specific retry logic

## Required Changes

### 1. Improve `src/api/axios.js`
- **Add response interceptor** to detect 403 CSRF errors and auto-retry once with fresh token
- **Make `getCookie` more robust** (handle edge cases, whitespace)
- **Ensure CSRF token is fetched before mutating requests** if not present
- **Add request queue** to prevent concurrent CSRF fetch attempts

### 2. Fix `src/context/AuthContext.jsx`
- **Await `/accounts/csrf/` call** in `useEffect` before allowing login/register
- **Add loading state** for CSRF initialization
- **Expose `csrfReady` state** so forms can disable submit until ready

### 3. Update Login/Register Pages (`src/pages/auth/Login.jsx`, `Register.jsx`)
- **Disable submit buttons** while `csrfReady` is false
- **Show user-friendly message** when CSRF is initializing
- **Handle CSRF-specific errors** with clearer messaging (e.g., "Session expired, please refresh")

### 4. Add CSRF Utility (`src/utils/csrf.js` - new file)
- Centralize cookie parsing logic
- Provide `ensureCsrfToken()` function that fetches `/accounts/csrf/` and returns promise
- Export for use in axios interceptors and AuthContext

## Implementation Order
1. Create `src/utils/csrf.js` with shared utilities
2. Update `src/api/axios.js` with response interceptor and queue
3. Update `src/context/AuthContext.jsx` to await CSRF init
4. Update `Login.jsx` and `Register.jsx` to use `csrfReady` state

## Validation
- Test login/register flow on deployed frontend (Vercel) against Django backend (Render)
- Verify no "CSRF cookie not set" errors in browser console
- Confirm automatic retry works on token expiry
- Check that forms are disabled until CSRF is ready

## Out of Scope
- Django backend configuration changes (CSRF_COOKIE_SAMESITE, CSRF_TRUSTED_ORIGINS, etc.)
- These must be configured in the separate Django repository