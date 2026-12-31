// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router hooks kosam
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// 1.2 Password toggle icon kosam
import { Eye, EyeOff } from "lucide-react";

// 1.3 Auth context and validation kosam
import { useAuth } from "../../context/AuthContext";
import { isValidPassword } from "../../utils/validation";

// 1.4 Login styling kosam
import "./Login.css";


// ==========================================
// 2. LOGIN PAGE COMPONENT
// ==========================================

// 2.1 Simulated demo login screen with quick account switcher
function Login() {
    // 2.1.1 Context and navigation
    const { users, rememberedUsername, login, switchAccount } = useAuth();
    const navigate = useNavigate();

    // 2.1.2 Form state
    const [identifier, setIdentifier] = useState(rememberedUsername || "aarav.dev");
    const [password, setPassword] = useState("demo123");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // 2.1.3 Form submit handler
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        // 2.1.3.1 Input validation
        if (!identifier.trim()) {
            setError("Please enter your demo username or email.");
            return;
        }
        if (!isValidPassword(password)) {
            setError("Demo password must be at least 6 characters.");
            return;
        }

        // 2.1.3.2 Simulated login call
        setLoading(true);
        const result = await login(identifier, rememberMe);
        setLoading(false);

        if (!result.ok) {
            setError(result.error);
            return;
        }

        navigate("/");
    }

    // 2.1.4 Quick one-click demo account login
    function handleQuickSwitch(userId) {
        switchAccount(userId);
        navigate("/");
    }

    // 2.1.5 Login UI render
    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo-header">
                    <img src="/icons/logo.svg" alt="SNR Social" />
                    <h1>SNR Social</h1>
                    <p className="auth-subtitle">
                        Frontend Demo Mode — No real credentials are collected or stored.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="login-identifier">Username or Email</label>
                        <input
                            id="login-identifier"
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder="e.g. aarav.dev"
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">Demo Password</label>
                        <div className="password-wrap">
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter any 6+ chars"
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowPassword((prev) => !prev)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="auth-row">
                        <label className="remember-check">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                            />
                            <span>Remember username</span>
                        </label>
                        <Link to="/forgot-password" className="auth-link">
                            Forgot password?
                        </Link>
                    </div>

                    <button type="submit" className="btn-primary auth-submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                {/* 2.1.5.1 Quick Demo Account Switcher */}
                <div className="demo-accounts-box">
                    <p className="demo-accounts-title">Quick Demo Accounts</p>
                    <div className="demo-accounts-list">
                        {users.slice(0, 3).map((u) => (
                            <button
                                key={u.id}
                                type="button"
                                className="btn-secondary demo-chip"
                                onClick={() => handleQuickSwitch(u.id)}
                            >
                                @{u.username}
                            </button>
                        ))}
                    </div>
                </div>

                <p className="auth-footer-text">
                    New to SNR Social?{" "}
                    <Link to="/register" className="auth-link">
                        Create demo account
                    </Link>
                </p>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Login;
