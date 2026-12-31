// =====================================
// 1. IMPORT REQUIRED PACKAGES
// =====================================

import { useState, useEffect } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";


// =====================================
// 2. IMPORT PAGES
// =====================================

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";

// NEW: Account management page
import Account from "./pages/Account";


// =====================================
// 3. IMPORT AUTHENTICATION APIs
// =====================================

import {
    getToken,
    clearToken,
    getCurrentUser,
    logout
} from "./api/authApi";


// =====================================
// 4. IMPORT CSS
// =====================================

import "./Auth.css";


// =====================================
// 5. MAIN APPLICATION
// =====================================

function App() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);


    // =====================================
    // 6. RESTORE LOGIN AFTER REFRESH
    // =====================================

    useEffect(() => {

        async function restoreLogin() {

            try {

                if (getToken()) {

                    const data = await getCurrentUser();

                    setUser(data);
                }

            } catch {

                clearToken();

            } finally {

                setLoading(false);
            }
        }


        function handleExpiredSession() {

            clearToken();
            setUser(null);
        }


        window.addEventListener(
            "auth-expired",
            handleExpiredSession
        );

        restoreLogin();


        return () => {

            window.removeEventListener(
                "auth-expired",
                handleExpiredSession
            );
        };

    }, []);


    // =====================================
    // 7. LOGIN
    // =====================================

    function handleLogin(userData) {

        setUser(userData);
    }


    // =====================================
    // 8. LOGOUT
    // =====================================

    async function handleLogout() {

        try {

            await logout();

        } catch {

            alert("Server logout could not be confirmed.");

        } finally {

            clearToken();
            setUser(null);
        }
    }


    // =====================================
    // 9. LOADING STATE
    // =====================================

    if (loading) {

        return <h2>Loading application...</h2>;
    }


    // =====================================
    // 10. APPLICATION ROUTES
    // =====================================

    return (

        <BrowserRouter>

            <Routes>

                {/* 1. HOME ROUTE */}

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />


                {/* 2. LOGIN ROUTE */}

                <Route
                    path="/login"
                    element={
                        user ? (
                            <Navigate
                                to={
                                    user.role === "ADMIN"
                                        ? "/admin"
                                        : "/student"
                                }
                                replace
                            />
                        ) : (
                            <Login onLogin={handleLogin} />
                        )
                    }
                />


                {/* 3. ADMIN DASHBOARD */}

                <Route
                    path="/admin"
                    element={
                        user?.role === "ADMIN" ? (
                            <AdminDashboard
                                user={user}
                                onLogout={handleLogout}
                            />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />


                {/* 4. STUDENT DASHBOARD */}

                <Route
                    path="/student"
                    element={
                        user?.role === "STUDENT" ? (
                            <StudentDashboard
                                user={user}
                                onLogout={handleLogout}
                            />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />


                {/* 5. NEW: CREATE ACCOUNT */}

                <Route
                    path="/register"
                    element={<Account key="register" />}
                />


                {/* 6. NEW: EMAIL VERIFICATION */}

                <Route
                    path="/verify-email"
                    element={<Account key="verify" />}
                />


                {/* 7. NEW: FORGOT PASSWORD */}

                <Route
                    path="/forgot-password"
                    element={<Account key="forgot" />}
                />


                {/* 8. NEW: RESET PASSWORD */}

                <Route
                    path="/reset-password"
                    element={<Account key="reset" />}
                />


                {/* 9. INVALID ROUTES */}

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;