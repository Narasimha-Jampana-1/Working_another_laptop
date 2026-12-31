# Interview Questions (`INTERVIEW_QUESTIONS.md`)

## Beginner
1. Why did we separate `.jsx` and `.css` files per component?
2. How does `ThemeContext` persist Light/Dark mode across browser refreshes?
3. What is the difference between `Link` and `NavLink` in React Router?

## Intermediate
4. Why does `PostContext` use `useReducer` for posts instead of multiple `useState` calls?
5. How does `useDebounce` prevent unnecessary filtering on every keystroke in `Search.jsx`?
6. How does `useInfiniteScroll` use `IntersectionObserver` to load more posts?
7. Why should `URL.revokeObjectURL` be called in `useEffect` cleanup?

## Advanced
8. How would you migrate `PostContext` and `AuthContext` from LocalStorage to a FastAPI + PostgreSQL backend with optimistic UI updates?
9. How does `React.lazy` + `Suspense` improve initial bundle load time for a 32-page app?
10. What are the storage limits of `LocalStorage` vs `IndexedDB`, and why did we store uploaded media blobs in `IndexedDB`?
