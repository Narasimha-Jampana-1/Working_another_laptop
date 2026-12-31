# Folder Guide (`FOLDER_GUIDE.md`)

- `public/images/` — Local SVG photography/poster assets (`posts/`) and user avatars (`avatars/`) with zero broken links.
- `public/icons/` — Original SVG brand logo (`logo.svg`).
- `src/components/` — Reusable UI components (`Sidebar`, `Navbar`, `BottomNavigation`, `PostCard`, `StoryCard`, `CommentCard`, `ProfileCard`, `SearchBar`, `Modal`, `Toast`, `Loader`, `ProtectedRoute`, `ErrorBoundary`), each with its own `.jsx` and `.css`.
- `src/pages/` — All 32 application pages, each in its own folder with `.jsx` and `.css`.
- `src/context/` — Global state providers (`ThemeContext`, `AuthContext`, `PostContext`, `MessageContext`).
- `src/hooks/` — Reusable custom hooks (`useLocalStorage`, `useDebounce`, `useInfiniteScroll`).
- `src/dataset/` — Local JSON datasets (`users`, `posts`, `stories`, `videos`, `comments`, `messages`, `notifications`).
- `src/services/` — Storage and media abstractions (`storageService.js`, `mediaService.js`, `mockApi.js`).
- `src/utils/` — Pure helper functions (`formatDate.js`, `validation.js`, `helpers.js`).
- `src/routes/` — Route definitions and `AppShell` layout (`AppRoutes.jsx`).
- `src/styles/` — Design tokens (`variables.css`), base utilities (`global.css`), and breakpoints (`responsive.css`).
- `tests/` — Vitest + React Testing Library test suite.
