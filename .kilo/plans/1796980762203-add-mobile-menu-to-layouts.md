# Plan: Add Mobile Menu to Admin & Counsellor Layouts

## Goal
Add functional mobile navigation toggle to `AdminLayout.jsx` and `CounsellorLayout.jsx` matching the pattern in `StudentLayout.jsx`.

## Current State
- `StudentLayout.jsx` (lines 9, 30-35, 38): Has `menuOpen` state, hamburger button, and `sidebar-open` class toggle
- `AdminLayout.jsx` & `CounsellorLayout.jsx`: Only have CSS `@media (max-width: 768px)` that hides sidebar - no toggle button exists
- CSS already supports `.sidebar-open` class for `.app-sidebar` (global.css:776-778)

## Implementation

### 1. AdminLayout.jsx
- Add `useState` import
- Add `menuOpen` state
- Add mobile menu button (hamburger) before sidebar
- Add `sidebar-open` class conditional to `admin-sidebar`
- Add `onClick` to close menu when nav link clicked

### 2. CounsellorLayout.jsx
- Same changes as AdminLayout
- Target class: `counsellor-sidebar` (needs CSS support)

### 3. CSS Updates (global.css)
- Add `.counsellor-sidebar` responsive rules matching `.app-sidebar` pattern (lines 763-799)
- Ensure `z-index` layering works for both sidebars

## Files to Modify
1. `src/layouts/AdminLayout.jsx`
2. `src/layouts/CounsellorLayout.jsx`
3. `src/styles/global.css` (add counsellor sidebar responsive rules)

## Validation
- Test on mobile viewport (≤768px): hamburger appears, sidebar toggles, links close menu
- Test on desktop (>768px): hamburger hidden, sidebar always visible
- Verify no regression in StudentLayout