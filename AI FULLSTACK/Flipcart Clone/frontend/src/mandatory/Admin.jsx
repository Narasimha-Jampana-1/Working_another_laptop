// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Admin form state kosam React Hook
import { useState } from "react";

// 1.2 Admin page styling import
import "./Admin.css";


// ==========================================
// 2. ADMIN LOGIN COMPONENT
// ==========================================

// 2.1 Parent nunchi callbacks receive chestundi
function Admin({ onAdminLoginSuccess, onSwitchToCustomer }) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Admin email store chestundi
    const [adminEmail, setAdminEmail] = useState("");

    // 3.2 Admin password store chestundi
    const [adminPassword, setAdminPassword] = useState("");

    // 3.3 UPDATED: Admin access code default value (demo kosam)
    const [accessCode, setAccessCode] = useState("SNR-ADMIN");

    // 3.4 Password visible / hidden toggle state
    const [showPassword, setShowPassword] = useState(false);

    // 3.5 Validation or login error message store chestundi
    const [errorMessage, setErrorMessage] = useState("");

    // 3.6 Simulated submit loading state
    const [isLoading, setIsLoading] = useState(false);


    // ==========================================
    // 4. VALIDATION & SUBMIT LOGIC
    // ==========================================

    // 4.1 UPDATED: Admin demo credentials (user@g / 123456) validate chestundi
    function validateAdminForm() {
        // 4.1.1 Admin email empty check
        const trimmedEmail = adminEmail.trim();
        if (!trimmedEmail) {
            return "Please enter the admin email address.";
        }

        // 4.1.2 Password empty check
        if (!adminPassword) {
            return "Please enter the admin password.";
        }

        // 4.1.3 UPDATED: Fixed demo admin credentials check
        if (trimmedEmail !== "user@g" || adminPassword !== "123456") {
            return "Invalid admin credentials. Use user@g and 123456.";
        }

        // 4.1.4 Access code required check
        if (!accessCode.trim()) {
            return "Please enter the admin access code.";
        }

        // 4.1.5 All checks passed
        return "";
    }

    // 4.2 Admin login submit handle chestundi
    function handleAdminSubmit(event) {
        // 4.2.1 Default form reload stop chestundi
        event.preventDefault();

        // 4.2.2 Old error clear chestundi
        setErrorMessage("");

        // 4.2.3 Validation run chestundi
        const validationError = validateAdminForm();
        if (validationError) {
            setErrorMessage(validationError);
            return;
        }

        // 4.2.4 Simulated admin login (Backend vachaka real role auth pettali)
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);

            // 4.2.5 Parent ki simulated admin user info pampistundi
            if (onAdminLoginSuccess) {
                onAdminLoginSuccess({
                    name: adminEmail.trim().split("@")[0],
                    email: adminEmail.trim(),
                    role: "admin"
                });
            }
        }, 400);
    }


    // ==========================================
    // 5. JSX UI RENDER
    // ==========================================

    // 5.1 Admin login layout return chestundi
    return (
        <main className="admin-login-page">
            {/* 5.2 Centered admin login card */}
            <section className="admin-login-card" aria-labelledby="admin-heading">
                {/* 5.2.1 Admin portal header */}
                <header className="admin-login-header">
                    <span className="admin-badge">SNR COMMERS • ADMIN</span>
                    <h1 id="admin-heading" className="admin-login-title">
                        Admin Portal Login
                    </h1>
                    <p className="admin-login-subtitle">
                        Manage products, inventory, and customer orders.
                    </p>
                </header>

                {/* 5.2.2 Error alert box */}
                {errorMessage && (
                    <div className="admin-login-error" role="alert">
                        {errorMessage}
                    </div>
                )}

                {/* 5.2.3 Admin login form */}
                <form className="admin-login-form" onSubmit={handleAdminSubmit} noValidate>
                    {/* 5.2.3.1 Admin email field */}
                    <div className="admin-field">
                        <label htmlFor="admin-email" className="admin-label">
                            Admin Email
                        </label>
                        <input
                            id="admin-email"
                            type="email"
                            className="admin-input"
                            placeholder="admin@snrcommers.com"
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    {/* 5.2.3.2 Admin password field with toggle */}
                    <div className="admin-field">
                        <label htmlFor="admin-password" className="admin-label">
                            Password
                        </label>
                        <div className="admin-password-wrap">
                            <input
                                id="admin-password"
                                type={showPassword ? "text" : "password"}
                                className="admin-input"
                                placeholder="Minimum 6 characters"
                                value={adminPassword}
                                onChange={(e) => setAdminPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />
                            {/* 5.2.3.3 Show/Hide button */}
                            <button
                                type="button"
                                className="admin-toggle-btn"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    {/* 5.2.3.4 Simulated admin access code field */}
                    <div className="admin-field">
                        <label htmlFor="admin-code" className="admin-label">
                            Admin Access Code (Demo)
                        </label>
                        <input
                            id="admin-code"
                            type="text"
                            className="admin-input"
                            placeholder="e.g. SNR-ADMIN"
                            value={accessCode}
                            onChange={(e) => setAccessCode(e.target.value)}
                            required
                        />
                    </div>

                    {/* 5.2.3.5 Submit button */}
                    <button
                        type="submit"
                        className="admin-submit-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? "Verifying..." : "Login as Admin"}
                    </button>
                </form>

                {/* 5.2.4 Switch back to Customer Login */}
                <footer className="admin-login-footer">
                    <p className="admin-demo-note">
                        Demo admin login: Email <strong>user@g</strong> &amp; Password <strong>123456</strong>
                    </p>
                    <button
                        type="button"
                        className="admin-switch-btn"
                        onClick={onSwitchToCustomer}
                    >
                        Back to Customer Login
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
export default Admin;
