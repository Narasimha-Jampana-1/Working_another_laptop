// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Form state & validation kosam React Hook
import { useState } from "react";

// 1.2 Login page styling import
import "./Login.css";


// ==========================================
// 2. LOGIN COMPONENT
// ==========================================

// 2.1 Parent nunchi callbacks receive chestundi
function Login({ onLoginSuccess, onSwitchToAdmin }) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 User email store chestundi
    const [email, setEmail] = useState("");

    // 3.2 User password store chestundi
    const [password, setPassword] = useState("");

    // 3.3 Password visible / hidden toggle state
    const [showPassword, setShowPassword] = useState(false);

    // 3.4 Validation or login error message store chestundi
    const [errorMessage, setErrorMessage] = useState("");

    // 3.5 Simulated login submit loading state
    const [isLoading, setIsLoading] = useState(false);


    // ==========================================
    // 4. VALIDATION & SUBMIT LOGIC
    // ==========================================

    // 4.1 UPDATED: Demo credentials (user@g / 123456) validate chestundi
    function validateForm() {
        // 4.1.1 Email trim chesi empty check chestundi
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            return "Please enter your email address.";
        }

        // 4.1.2 Password empty check chestundi
        if (!password) {
            return "Please enter your password.";
        }

        // 4.1.3 UPDATED: Fixed demo credentials match check
        if (trimmedEmail !== "user@g" || password !== "123456") {
            return "Invalid credentials. Use user@g and 123456.";
        }

        // 4.1.4 Anni checks pass aithe empty string return chestundi
        return "";
    }

    // 4.2 Login form submit handle chestundi
    function handleSubmit(event) {
        // 4.2.1 Page reload avvakunda stop chestundi
        event.preventDefault();

        // 4.2.2 Previous error clear chestundi
        setErrorMessage("");

        // 4.2.3 Validation run chesi error unte stop chestundi
        const validationError = validateForm();
        if (validationError) {
            setErrorMessage(validationError);
            return;
        }

        // 4.2.4 Simulated login start chestundi (Backend vachaka API call pettali)
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);

            // 4.2.5 Parent component ki demo user data pampistundi
            if (onLoginSuccess) {
                onLoginSuccess({
                    name: email.trim().split("@")[0],
                    email: email.trim(),
                    role: "customer"
                });
            }
        }, 400);
    }


    // ==========================================
    // 5. JSX UI RENDER
    // ==========================================

    // 5.1 Login page main layout return chestundi
    return (
        <main className="login-page">
            {/* 5.2 Centered login card */}
            <section className="login-card" aria-labelledby="login-heading">
                {/* 5.2.1 Brand & page title */}
                <header className="login-header">
                    <span className="login-brand">SNR COMMERS</span>
                    <h1 id="login-heading" className="login-title">Customer Login</h1>
                    <p className="login-subtitle">
                        Sign in to shop, track orders, and manage your cart.
                    </p>
                </header>

                {/* 5.2.2 Error alert box (error unte matrame kanipistundi) */}
                {errorMessage && (
                    <div className="login-error" role="alert">
                        {errorMessage}
                    </div>
                )}

                {/* 5.2.3 Login form */}
                <form className="login-form" onSubmit={handleSubmit} noValidate>
                    {/* 5.2.3.1 Email input group */}
                    <div className="login-field">
                        <label htmlFor="customer-email" className="login-label">
                            Email Address
                        </label>
                        <input
                            id="customer-email"
                            type="email"
                            className="login-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    {/* 5.2.3.2 Password input group with toggle */}
                    <div className="login-field">
                        <label htmlFor="customer-password" className="login-label">
                            Password
                        </label>
                        <div className="login-password-wrap">
                            <input
                                id="customer-password"
                                type={showPassword ? "text" : "password"}
                                className="login-input"
                                placeholder="Minimum 6 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />
                            {/* 5.2.3.3 Password show/hide button */}
                            <button
                                type="button"
                                className="login-toggle-btn"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {/* 5.2.3.4 Primary submit button */}
                    <button
                        type="submit"
                        className="login-submit-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? "Signing in..." : "Login"}
                    </button>
                </form>

                {/* 5.2.4 Demo note & Admin switch footer */}
                <footer className="login-footer">
                    <p className="login-demo-note">
                        Demo login: Email <strong>user@g</strong> &amp; Password <strong>123456</strong>
                    </p>
                    <button
                        type="button"
                        className="login-switch-btn"
                        onClick={onSwitchToAdmin}
                    >
                        Are you an Admin? Go to Admin Login
                    </button>
                </footer>
            </section>
        </main>
    );
}


// ==========================================
// 6. EXPORT
// ==========================================

// 6.1 App.jsx lo use cheyadaniki export chestundi
export default Login;
