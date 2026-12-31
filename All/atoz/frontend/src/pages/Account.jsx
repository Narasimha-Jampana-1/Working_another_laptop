import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { apiRequest } from "../api/authApi";


function Account() {

    const location = useLocation();

    const mode = location.pathname.slice(1);

    const isRegister = mode === "register";

    const isForgot = mode === "forgot-password";

    const needsPassword =
        mode === "verify-email" ||
        mode === "reset-password";

    const token = new URLSearchParams(
        location.hash.slice(1)
    ).get("token");


    const [email, setEmail] = useState("");

    const [studentId, setStudentId] = useState("");

    const [password, setPassword] = useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    const titles = {
        "register": "Create Account",
        "forgot-password": "Forgot Password?",
        "verify-email": "Verify Your Account",
        "reset-password": "Reset Password"
    };


    const subtitles = {
        "register":
            "Register using your existing student details.",

        "forgot-password":
            "Enter your registered email address.",

        "verify-email":
            "Set a secure password to activate your account.",

        "reset-password":
            "Create a new password for your account."
    };


    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setMessage("");

        let body;


        if (isRegister) {

            body = {
                student_id: Number(studentId),
                email
            };

        } else if (isForgot) {

            body = { email };

        } else if (needsPassword) {

            if (!token) {

                setError("Invalid or missing link");
                return;
            }

            if (password.length < 15) {

                setError(
                    "Password must contain at least 15 characters"
                );

                return;
            }

            if (password !== confirmPassword) {

                setError("Passwords do not match");
                return;
            }

            body = {
                token,
                password
            };

        } else {

            setError("Invalid page");
            return;
        }


        setLoading(true);

        try {

            const data = await apiRequest(
                `/auth/${mode}`,
                "POST",
                body
            );

            setMessage(data.message);

            setPassword("");
            setConfirmPassword("");

            if (needsPassword) {

                window.history.replaceState(
                    null,
                    "",
                    location.pathname
                );
            }

        } catch (err) {

            setError(
                err.message || "Something went wrong"
            );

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

                <h1>{titles[mode]}</h1>

                <p className="login-subtitle">
                    {subtitles[mode]}
                </p>

                {!message && (

                    <form onSubmit={handleSubmit}>

                        {isRegister && (

                            <>

                                <label>Student ID</label>

                                <input
                                    type="number"
                                    min="1"
                                    value={studentId}
                                    onChange={e =>
                                        setStudentId(e.target.value)
                                    }
                                    placeholder="Enter student ID"
                                    required
                                />

                            </>
                        )}


                        {(isRegister || isForgot) && (

                            <>

                                <label>Email Address</label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={e =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="Enter registered email"
                                    required
                                />

                            </>
                        )}


                        {needsPassword && (

                            <>

                                <label>New Password</label>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={e =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Minimum 15 characters"
                                    minLength={15}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    required
                                />

                                <div className="password-meter">

                                    <div
                                        style={{
                                            width: `${
                                                Math.min(
                                                    password.length / 20,
                                                    1
                                                ) * 100
                                            }%`
                                        }}
                                    />

                                </div>

                                <small>
                                    Password length: {password.length}
                                </small>

                                <label>Confirm Password</label>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={e =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    required
                                />

                                <label className="show-password-row">

                                    <input
                                        type="checkbox"
                                        checked={showPassword}
                                        onChange={e =>
                                            setShowPassword(e.target.checked)
                                        }
                                    />

                                    Show passwords

                                </label>

                            </>
                        )}


                        {error && (

                            <p className="auth-error">
                                {error}
                            </p>
                        )}


                        <button
                            className="login-button"
                            disabled={loading}
                        >

                            {loading
                                ? "Please wait..."
                                : isRegister
                                ? "Send Verification Email"
                                : isForgot
                                ? "Send Reset Link"
                                : mode === "verify-email"
                                ? "Create Account"
                                : "Reset Password"
                            }

                        </button>

                    </form>
                )}


                {message && (

                    <div className="auth-success">

                        {message}

                    </div>
                )}


                <div className="auth-bottom">

                    <Link to="/login">

                        Back to Login

                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Account;