// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// 1.2 Auth context and validators kosam
import { useAuth } from "../../context/AuthContext";
import { isValidEmail, isValidUsername, isValidPassword } from "../../utils/validation";

// 1.3 Register styling kosam
import "./Register.css";


// ==========================================
// 2. REGISTER PAGE COMPONENT
// ==========================================

// 2.1 New local demo account create chese registration page
function Register() {
    // 2.1.1 Context and navigation
    const { register } = useAuth();
    const navigate = useNavigate();

    // 2.1.2 Controlled form fields
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // 2.1.3 Form submission handler
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        // 2.1.3.1 Field validations
        if (!fullName.trim()) {
            setError("Full name is required.");
            return;
        }
        if (!isValidUsername(username)) {
            setError("Username must be 3-24 characters (letters, numbers, . or _).");
            return;
        }
        if (!isValidEmail(email)) {
            setError("Please enter a valid email address.");
            return;
        }
        if (!isValidPassword(password)) {
            setError("Password must be at least 6 characters.");
            return;
        }

        // 2.1.3.2 Simulated registration call
        setLoading(true);
        const result = await register({ fullName, username, email });
        setLoading(false);

        if (!result.ok) {
            setError(result.error);
            return;
        }

        navigate("/");
    }

    // 2.1.4 Register UI render
    return (
        <div className="register-page">
            <div className="register-card">
                <div className="register-header">
                    <img src="/icons/logo.svg" alt="SNR Social" />
                    <h1>Create Demo Account</h1>
                    <p>Simulated registration — stored locally in your browser only.</p>
                </div>

                <form onSubmit={handleSubmit} className="register-form">
                    {error && (
                        <div className="register-error" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="register-field">
                        <label htmlFor="reg-name">Full Name</label>
                        <input
                            id="reg-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Kavya Reddy"
                        />
                    </div>

                    <div className="register-field">
                        <label htmlFor="reg-username">Username</label>
                        <input
                            id="reg-username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g. kavya.creates"
                        />
                    </div>

                    <div className="register-field">
                        <label htmlFor="reg-email">Email</label>
                        <input
                            id="reg-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="kavya@snrsocial.demo"
                        />
                    </div>

                    <div className="register-field">
                        <label htmlFor="reg-password">Demo Password</label>
                        <input
                            id="reg-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                        />
                    </div>

                    <button type="submit" className="btn-primary register-submit" disabled={loading}>
                        {loading ? "Creating account..." : "Sign Up"}
                    </button>
                </form>

                <p className="register-footer">
                    Already have a demo account?{" "}
                    <Link to="/login" className="register-link">
                        Sign in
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
export default Register;
