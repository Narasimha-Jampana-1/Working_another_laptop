// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router and global error boundary kosam
import { BrowserRouter } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";

// 1.2 Context providers kosam
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { PostProvider } from "./context/PostContext";
import { MessageProvider } from "./context/MessageContext";

// 1.3 Routes and Toast kosam
import AppRoutes from "./routes/AppRoutes";
import Toast from "./components/Toast/Toast";

// 1.4 App styling kosam
import "./App.css";


// ==========================================
// 2. ROOT APP COMPONENT
// ==========================================

// 2.1 Global providers, router, and toast mount chestundi
function App() {
    // 2.1.1 Context hierarchy render
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <ThemeProvider>
                    <AuthProvider>
                        <PostProvider>
                            <MessageProvider>
                                <div className="app-root">
                                    <AppRoutes />
                                    <Toast />
                                </div>
                            </MessageProvider>
                        </PostProvider>
                    </AuthProvider>
                </ThemeProvider>
            </BrowserRouter>
        </ErrorBoundary>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 main.jsx lo render cheyadaniki
export default App;
