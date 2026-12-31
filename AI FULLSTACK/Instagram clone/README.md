# SNR Social — Premium Frontend Social Media Platform

SNR Social is a complete, responsive, frontend-only social media web application inspired by Instagram, built with **React 18 (JavaScript ES6+)**, **Vite**, **React Router**, **Context API**, **CSS3**, **LocalStorage**, and **IndexedDB**.

> **Disclaimer**: Authentication, direct messaging, notifications, and privacy toggles are **simulated locally** in the browser for portfolio and learning purposes. No real credentials are collected or transmitted.

## Tech Stack
- **UI**: React 18 (JavaScript ES6+), CSS3 (separate `.jsx` & `.css` per component/page), Lucide React
- **Routing**: React Router v7 (`BrowserRouter`, `Routes`, `Outlet`, `React.lazy`, `Suspense`)
- **State**: Context API (`ThemeContext`, `AuthContext`, `PostContext`, `MessageContext`), `useReducer`, custom hooks
- **Persistence**: `LocalStorage` (session, theme, posts, comments, drafts, settings) + `IndexedDB` (uploaded media blobs)
- **Testing**: Vitest + React Testing Library

## Approved Design System
- **Palette**: Obsidian & Coral Pulse (Light `#FAF9F7` / Dark `#09090B`, Primary `#E11D48` / `#FB7185`)
- **Typography**: `Plus Jakarta Sans` + `Inter`

## Setup & Commands
```bash
npm install
npm run dev
npm test
npm run build
```

## Implemented Pages (32)
Login, Register, Forgot Password, Home Feed, Stories Viewer, Create Story, Explore, Search, Short Videos, Create Post, Post Details, Comments, Notifications, Direct Messages, Individual Chat, Group Chat, My Profile, Other User Profile, Edit Profile, Followers, Following, Saved Posts, Collections, Liked Posts, Archived Posts, Settings, Privacy Settings, Blocked Users, Activity History, Help & Support, Error Page, and 404 Not Found.
