# React Concepts Implemented (`REACT_CONCEPTS.md`)

- **Functional Components & JSX**: Every page and component (`PostCard.jsx`, `Home.jsx`, etc.).
- **Props & Composition**: `Modal.jsx` (`children`), `PostCard.jsx` (`post`), `ProfileCard.jsx` (`user`, `subtitle`).
- **`useState` & Controlled Components**: `Login.jsx`, `CreatePost.jsx`, `EditProfile.jsx`.
- **`useEffect` & Cleanup**: `StoriesViewer.jsx` (timer cleanup), `ShortVideos.jsx` (`IntersectionObserver`), `CreatePost.jsx` (`URL.revokeObjectURL`).
- **`useRef`**: `useInfiniteScroll.js`, `IndividualChat.jsx` (`bottomRef.current.scrollIntoView`).
- **`useContext` & `useReducer`**: `PostContext.jsx` (`postsReducer`), `AuthContext.jsx`, `ThemeContext.jsx`, `MessageContext.jsx`.
- **`useMemo` & `useCallback`**: `Home.jsx` (`filteredPosts`, `handleLoadMore`), `Explore.jsx`, `Search.jsx`.
- **Custom Hooks**: `useLocalStorage.js`, `useDebounce.js`, `useInfiniteScroll.js`.
- **React Router (Dynamic, Nested, Protected)**: `AppRoutes.jsx` (`/post/:postId`, `/user/:username`, `AppShell` with `Outlet`, `ProtectedRoute.jsx`).
- **Lazy Loading & Suspense**: `React.lazy` + `<Suspense fallback={<Loader />}>` in `AppRoutes.jsx`.
- **Error Boundaries**: `ErrorBoundary.jsx` class component.
- **Testing**: `tests/app.test.jsx` using Vitest & React Testing Library.
