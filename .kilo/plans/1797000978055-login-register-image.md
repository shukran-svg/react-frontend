# Plan: Display `src/assets/login.jpg` on Login and Register pages

## Goal
Replace the currently broken wellness image on both auth pages with the image located at `src/assets/login.jpg`.

## Context
- Project: Vite + React 19 + react-router-dom (`vite.config.js`, `package.json`)
- `src/assets/login.jpg` exists (user said "src/assest"; that directory does not exist — real path is `src/assets`)
- `src/pages/auth/Login.jsx:57` uses `src="/images/wellness2.jpg"`
- `src/pages/auth/Register.jsx:47` uses `src="/images/wellness2.jpg"`
- `public/` contains only `icons.svg` and `favicon.svg` — no `wellness2.jpg`, so the current image is broken on both pages
- Lint: `oxlint` (`npm run lint`); build: `vite build` (`npm run build`)

## Decisions
1. Image file: `src/assets/login.jpg` (applies to both Login and Register pages)
2. Import method (Vite static asset): `import loginImage from '../../assets/login.jpg'` in each page, then `src={loginImage}` on the ``
3. Keep existing classes (`login-background-image`) and layout unchanged; only swap the `src` value and `alt` text

## Changes
- `src/pages/auth/Login.jsx`: add import, replace `src="/images/wellness2.jpg"` with `src={loginImage}`, update `alt`
- `src/pages/auth/Register.jsx`: same change

## Validation
- `npm run lint` passes (oxlint)
- `npm run build` succeeds (confirms Vite resolves the imported asset)
- Verify both `/login` and `/register` render the image without console 404 errors

## Open question (recommended answer)
- Confirm the image file is `src/assets/login.jpg` and it should be used identically on both Login and Register pages? [Recommended: Yes]

## Rollback
- Revert the two `src` edits if the image fails to load; prior value was `src="/images/wellness2.jpg"`
