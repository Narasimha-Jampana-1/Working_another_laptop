// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router link kosam
import { useState } from "react";
import { Link } from "react-router-dom";

// 1.2 Email validator kosam
import { isValidEmail } from "../../utils/validation";

// 1.3 Styling kosam
import "./ForgotPassword.css";


// ==========================================
// 2. FORGOT PASSWORD COMPONENT
// ==========================================

// 2.1 Simulated password reset instructions screen
function ForgotPassword() {
    // 2.1.1 Input and feedback states
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [sent, setSent] = useState(false);

    // 2.1.2 Reset submit handler
    function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!isValidEmail(email)) {
            setError("Please enter a valid demo email address.");
            return;
        }

        // 2.1.2.1 Simulated reset confirmation
        setSent(true);
    }

    // 2.1.3 UI render
    return (
        <div className="forgot-page">
            <div className="forgot-card">
                <h1>Reset Demo Password</h1>
                <p className="forgot-desc">
                    This is a frontend-only simulation. No real email is dispatched.
                </p>

                {sent ? (
                    <div className="forgot-success" role="status">
                        Demo reset instructions simulated for <strong>{email}</strong>. You can
                        sign in with any 6+ character demo password.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="forgot-form">
                        {error && (
                            <div className="forgot-error" role="alert">
                                {error}
                            </div>
                        )}
                        <label htmlFor="forgot-email">Demo Email Address</label>
                        <input
                            id="forgot-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="aarav.dev@snrsocial.demo"
                        />
                        <button type="submit" className="btn-primary">
                            Send Demo Reset Link
                        </button>
                    </form>
                )}

                <Link to="/login" className="forgot-back-link">
                    Back to Sign In
                </Link>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default ForgotPassword;
