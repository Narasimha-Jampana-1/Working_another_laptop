# Project Flow (`PROJECT_FLOW.md`)

```mermaid
flowchart TD
    Main["main.jsx (Global CSS + StrictMode)"] --> App["App.jsx (ErrorBoundary + BrowserRouter)"]
    App --> Providers["ThemeProvider > AuthProvider > PostProvider > MessageProvider"]
    Providers --> Routes["AppRoutes.jsx (Lazy + Suspense)"]
    Routes -->|Unauthenticated| Auth["Login / Register / ForgotPassword"]
    Routes -->|Authenticated| Shell["AppShell (Sidebar + Navbar + Outlet + BottomNav)"]
    Shell --> Home["Home Feed + Stories"]
    Shell --> Explore["Explore & Search"]
    Shell --> Reels["Short Videos (IntersectionObserver)"]
    Shell --> Create["Create Post (IndexedDB + LocalStorage)"]
    Shell --> DM["Messages / Individual & Group Chat"]
    Shell --> Profile["Profile / Saved / Collections / Settings"]
```
