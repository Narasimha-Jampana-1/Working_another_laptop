# Learning Guide (`LEARNING_GUIDE.md`)

## 1. Context API vs Props
- **English**: Props pass data parent-to-child; Context API shares global state (Auth, Theme, Posts) without prop drilling.
- **Roman Telugu**: Parent nunchi child ki data pampadaniki props vadatamu. Kaani chala components lo same data (theme, logged-in user) kavali ante Context API use chestamu.

## 2. `useReducer` (`PostContext.jsx`)
- **English**: Centralizes complex state transitions (`ADD_POST`, `TOGGLE_LIKE`, `DELETE_POST`) in one pure reducer function.
- **Roman Telugu**: Chala actions okate state meeda unte (`ADD_POST`, `DELETE_POST`), `useState` badulu `useReducer` code ni clean ga unchutundi.

## 3. `useDebounce` (`Search.jsx`)
- **English**: Waits until the user pauses typing before running search filters.
- **Roman Telugu**: User fast ga type chesinappudu prathi keystroke ki search run kakunda koncham wait chesi search cheyadam kosam debounce vadatamu.

## 4. Practice Exercises
1. Add a new CSS filter preset in `src/pages/CreatePost/CreatePost.jsx`.
2. Add a "Clear All Notifications" button in `src/pages/Notifications/Notifications.jsx`.
3. Write a new unit test in `tests/app.test.jsx` for `isValidUrl`.
