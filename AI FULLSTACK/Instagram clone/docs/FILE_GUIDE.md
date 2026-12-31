# File Guide (`FILE_GUIDE.md`)

| File | Responsibility | Key Exports |
| :--- | :--- | :--- |
| `src/main.jsx` | App bootstrap, imports global CSS | `createRoot` mount |
| `src/App.jsx` | Wraps `ErrorBoundary`, `BrowserRouter`, 4 Context Providers, `Toast` | `App` |
| `src/routes/AppRoutes.jsx` | Lazy loads all 32 pages, `AppShell` layout, `ProtectedRoute` | `AppRoutes` |
| `src/context/ThemeContext.jsx` | Light/Dark mode persisted in `snr_theme` | `ThemeProvider`, `useTheme` |
| `src/context/AuthContext.jsx` | Simulated auth, demo accounts, follow/block/mute, activity log | `AuthProvider`, `useAuth` |
| `src/context/PostContext.jsx` | `useReducer` for posts, comments, stories, videos, saved, collections, toast | `PostProvider`, `usePosts` |
| `src/context/MessageContext.jsx` | 20 conversations, drafts, pin/mute/archive, reactions | `MessageProvider`, `useMessages` |
| `src/services/storageService.js` | Safe `LocalStorage` JSON load/save/clear | `loadFromStorage`, `saveToStorage`, `clearAppStorage` |
| `src/services/mediaService.js` | `IndexedDB` blob storage & `FileReader` DataURL helper | `saveMediaToDB`, `getMediaUrlFromDB`, `fileToDataUrl` |
| `src/hooks/useDebounce.js` | Debounces search input | `useDebounce` |
| `src/hooks/useInfiniteScroll.js` | `IntersectionObserver` pagination trigger | `useInfiniteScroll` |
