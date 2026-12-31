import { useState } from "react";
import { Link } from "react-router-dom";

import { login, saveToken } from "../api/authApi";


function Login({ onLogin }) {

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] =
        useState(false);


    async function handleLogin(event) {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await login(email, password);

            saveToken(data.access_token);

            onLogin(data.user);

        } catch (err) {

            setError(err.message || "Login failed");

        } finally {

            setLoading(false);
        }
    }


    return (

        <div className="auth-page">

            <div className="login-container advanced-auth">

                <div className="login-brand">
                    SMS
                </div>

                <h1>Welcome Back</h1>

                <p className="login-subtitle">
                    Sign in to Student Management System
                </p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                    />

                    <label>Password</label>

                    <div className="password-wrapper">

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Enter your password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >

                            {showPassword ? "Hide" : "Show"}

                        </button>

                    </div>


                    <div className="forgot-link">

                        <Link to="/forgot-password">

                            Forgot password?

                        </Link>

                    </div>


                    {error && (

                        <p className="auth-error">

                            {error}

                        </p>
                    )}


                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >

                        {loading ? "Signing in..." : "Sign In"}

                    </button>

                </form>


                <div className="auth-divider" />


                <div className="auth-bottom">

                    Don't have an account?

                    <Link to="/register">

                        Create Account

                    </Link>

                </div>


                <p className="login-footer">

                    Student Management System

                </p>

            </div>

        </div>
    );
}

export default Login;