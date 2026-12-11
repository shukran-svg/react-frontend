# CSRF Plan Continuation: Remaining Fixes

## Interpretation
"Continue" is interpreted as continuing the most recent plan: "Frontend CSRF Handling Improvements" (`.kilo/plans/1797005124100-frontend-csrf-improvements.md`). Most of that plan is already implemented (see "Already complete"). The remaining work is driven by concrete defects found by code inspection.

## Already complete (no changes)
- `src/api/axios.js`: request interceptor ensures the CSRF token exists before mutating requests (post/put/patch/delete), with a request queue (`pendingRequests`) for concurrent waiters; response interceptor retries a 403 CSRF failure once with a fresh token via `ensureCsrfToken()` + `clearCsrfState()`.
- `src/utils/csrf.js`: `getCsrfToken()` cookie parsing, `ensureCsrfToken()` single-flight promise, `clearCsrfState()`, `isCsrfReady()`.
- `src/context/AuthContext.jsx`: `initCsrf()` awaited on mount; `csrfReady` state exposed; `login`/`register` await `initCsrf()`; `loading` gates `App` render.
- `src/pages/auth/Login.jsx` / `Register.jsx`: submit buttons use `disabled={!csrfReady}`; CSRF-initializing block (`login-csrf-loading` + `spinner` spans) rendered while `!csrfReady`.
- Login/Register now import `src/assets/login.jpg` and render it via `src={loginImage}`.
- Mobile menu (hamburger + `sidebar-open` toggle) added to `StudentLayout`, `AdminLayout`, `CounsellorLayout`; CSS for `.mobile-menu-button`, `.app-sidebar/.counsellor-sidebar/.admin-sidebar` + `.sidebar-open` exists in `src/styles/global.css` (media `max-width: 900px`).

## Remaining defects

### 1. Critical: `csrfToken` is never declared in `src/utils/csrf.js`
- Assignments to `csrfToken` exist at lines 17 (`setCsrfToken`), 27 (`ensureCsrfToken` early-return path), 36 (after fetch), and 51 (`clearCsrfState`), but no `let csrfToken = null;` declaration exists.
- ES modules run in strict mode, so every one of these assignments throws `ReferenceError: csrfToken is not defined`.
- Consequence: `ensureCsrfToken()` rejects on every path (even when the cookie already exists) → `AuthContext.initCsrf()` fails → `csrfReady` never becomes true → login/register submit buttons stay disabled forever; axios mutation requests hang in the request queue awaiting CSRF.

Fix: declare `let csrfToken = null;` next to `let csrfPromise = null;` (after line 5).

### 2. Missing CSS for `.login-csrf-loading` and `.spinner`
- `src/pages/auth/Login.jsx:127` and `src/pages/auth/Register.jsx:115` render:
  `<div className="login-csrf-loading"><span className="spinner"></span><span>Initializing secure session...</span></div>`
- No rule named `.login-csrf-loading` or `.spinner` exists in any CSS file (only Bootstrap's `spinner-border` is used elsewhere). Add both rules to `src/styles/global.css` (use existing design tokens; a small CSS spinner animation plus a centered, subtle loading box).

### 3. CSRF/session-expired error messaging in Login/Register catch blocks (plan item 3, incomplete)
- `Login.jsx` catch (lines 41-46) only surfaces `err.response?.data?.error || 'Login failed. Please try again.'`.
- `Register.jsx` catch (lines 28-38) surfaces API errors only.
- When the 403 CSRF retry (axios.js response interceptor) also fails (e.g., session truly expired), the user should see a friendly message such as "Session expired, please refresh and try again."
Fix: in both catch blocks, detect a CSRF failure (`err.response?.status === 403` or response data mentioning CSRF) and show that message instead of the generic error.

## Files to modify
1. `src/utils/csrf.js` — add `let csrfToken = null;` (single declaration near the top).
2. `src/styles/global.css` — add `.login-csrf-loading` and `.spinner` rules.
3. `src/pages/auth/Login.jsx` — CSRF 403 handling in the submit catch.
4. `src/pages/auth/Register.jsx` — CSRF 403 handling in the submit catch.

## Out of scope
- Django backend configuration (CSRF_COOKIE_SAMESITE, CSRF_TRUSTED_ORIGINS, etc.) — separate repository.
- Other page components (Dashboard, Checkins, Journal, Resources, Fund, Counsellor Cases/Admin Dashboard) — inspected, no changes required for the CSRF plan.

## Validation
- `npm run lint` (oxlint) passes.
- `npm run build` (vite build) succeeds.
- Runtime (deployed frontend vs Django backend on Render): on `/login` and `/register`, "Initializing secure session..." with spinner shows until `csrfReady`; submit buttons enable once the CSRF cookie/token is set; login/register succeed; no "CSRF cookie not set" console errors; a stale/invalid CSRF token on a mutating request is refreshed automatically (request interceptor) and a 403 CSRF response is retried once with the fresh token.
- Note: lint/build could not be executed in the planning environment (bash access restricted); these commands are for the implementation agent.

## Open question
None blocking: the remaining scope is fully determined by the defects above (csrfToken declaration, missing loading CSS, and CSRF 403 messaging in the auth forms). Recommended answer: implement all three fixes as listed.
