# Testing Guide (`TESTING.md`)

## Automated Tests (`tests/app.test.jsx`)
Run `npm test` (Vitest + React Testing Library + JSDOM):
1. `Utility Functions`: Validates `isValidEmail`, `isValidUsername`, `isValidPassword`, `isStoryExpired`, `formatTimeAgo`, `formatCount`, and `extractHashtags`.
2. `Home Feed`: Verifies `Add Story`, `For You`, and `Following` render cleanly.
3. `Theme Toggle`: Verifies clicking theme toggle updates `document.documentElement[data-theme="dark"]`.
4. `404 Routing`: Verifies unknown URLs render `Page Not Found`.

## Manual & Responsive Checklist
Test at `320px`, `375px`, `425px`, `768px`, `1024px`, `1366px`, `1440px`, `1920px`:
- Login / Logout / Demo Account Switching
- Create Post (drag & drop, filters, crop, IndexedDB)
- Like, Double-tap Heart, Comment, Save, Collection management
- Search debouncing & Explore category filtering
- Story 24h expiration & Archive restore
- Direct Messages & Group Chat drafts/reactions
