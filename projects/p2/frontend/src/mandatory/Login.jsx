// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state management kosam useState
import { useState } from "react";

// 1.2 Login component styling kosam CSS
import "./Login.css";


// ==========================================
// 2. LOGIN COMPONENT
// ==========================================

// 2.1 App.jsx nunchi required functions receive chestunnam
function Login({ onLogin, onRegister, onForgotPassword }) {


    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Email store chestundi
    // Previously saved email unte localStorage nunchi teesukuntundi
    const [email, setEmail] = useState(
        () => localStorage.getItem("snrEmail") || ""
    );

    // 3.2 Password store chestundi
    const [password, setPassword] = useState("");

    // 3.3 Password show and hide control chestundi
    const [showPassword, setShowPassword] = useState(false);

    // 3.4 Admin or Customer login identify chestundi
    const [isAdmin, setIsAdmin] = useState(false);

    // 3.5 Error messages store chestundi
    const [message, setMessage] = useState("");

    // 3.6 Remember Me checkbox manage chestundi
    const [remember, setRemember] = useState(
        () => Boolean(localStorage.getItem("snrEmail"))
    );


    // ==========================================
    // 4. LOGIN FUNCTION
    // ==========================================

    // 4.1 Login form submit chesinappudu execute avutundi
    function handleLogin(e) {

        // 4.2 Page reload avvakunda prevent chestundi
        e.preventDefault();

        // 4.3 Previous error message remove chestundi
        setMessage("");

        // 4.4 Empty email and password check chestundi
        if (!email.trim() || !password.trim()) {

            setMessage("Please fill all fields.");

            return;
        }

        // 4.5 Temporary frontend login credentials
        // Backend connect chesaka ee logic replace chestam

        const validLogin = isAdmin

            // 4.5.1 Admin credentials checking
            ? email.trim() === "admin@gmail.com" &&
              password === "admin123"

            // 4.5.2 Customer credentials checking
            : email.trim() === "user@gmail.com" &&
              password === "user123";


        // 4.6 Invalid credentials handling
        if (!validLogin) {

            // 4.6.1 Selected role batti error display chestundi
            setMessage(
                isAdmin
                    ? "Invalid admin credentials."
                    : "Invalid email or password."
            );

            return;
        }


        // 4.7 Remember Me functionality

        if (remember) {

            // 4.7.1 Email browser lo save chestundi
            localStorage.setItem("snrEmail", email.trim());

        } else {

            // 4.7.2 Saved email remove chestundi
            localStorage.removeItem("snrEmail");
        }


        // 4.8 Successful login details App.jsx ki send chestundi
        onLogin({

            // 4.8.1 User email
            email: email.trim(),

            // 4.8.2 User role
            role: isAdmin ? "admin" : "customer"
        });
    }


    // ==========================================
    // 5. ROLE CHANGE FUNCTION
    // ==========================================

    // 5.1 Customer and Admin madhya switch chestundi
    function changeRole(admin) {

        // 5.2 Selected role update chestundi
        setIsAdmin(admin);

        // 5.3 Previous error remove chestundi
        setMessage("");

        // 5.4 Previous password clear chestundi
        setPassword("");

        // 5.5 Password malli hide chestundi
        setShowPassword(false);
    }


    // ==========================================
    // 6. USER INTERFACE
    // ==========================================

    return (

        // 6.1 Complete login page container
        <div className="login-page">

            {/* 6.2 Login card container */}

            <div className="login-card">


                {/* 6.3 Company name */}

                <h1 className="login-logo">
                    SNR COMMERS
                </h1>


                {/* 6.4 Welcome heading */}

                <h2 className="login-heading">
                    Welcome Back
                </h2>


                {/* 6.5 Login description */}

                <p className="login-subtitle">
                    Sign in to your account
                </p>


                {/* ==========================================
                    7. CUSTOMER AND ADMIN SELECTION
                ========================================== */}

                {/* 7.1 Role selection container */}

                <div className="role-selection">

                    {/* 7.2 Customer login button */}

                    <button
                        type="button"
                        className={!isAdmin ? "active-role" : ""}
                        onClick={() => changeRole(false)}
                        aria-pressed={!isAdmin}
                    >
                        Customer
                    </button>


                    {/* 7.3 Admin login button */}

                    <button
                        type="button"
                        className={isAdmin ? "active-role" : ""}
                        onClick={() => changeRole(true)}
                        aria-pressed={isAdmin}
                    >
                        Admin
                    </button>

                </div>


                {/* ==========================================
                    8. LOGIN FORM
                ========================================== */}

                {/* 8.1 Form submit event */}

                <form onSubmit={handleLogin}>


                    {/* 8.2 Email field container */}

                    <div className="login-field">

                        {/* 8.2.1 Email label */}

                        <label htmlFor="email">
                            Email Address
                        </label>


                        {/* 8.2.2 Email input */}

                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            autoComplete="username"
                            required
                        />

                    </div>


                    {/* 8.3 Password field container */}

                    <div className="login-field">

                        {/* 8.3.1 Password label */}

                        <label htmlFor="password">
                            Password
                        </label>


                        {/* 8.3.2 Input and show button container */}

                        <div className="password-container">

                            {/* 8.3.3 Password input */}

                            <input
                                id="password"
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                autoComplete="current-password"
                                required
                            />


                            {/* 8.3.4 Password show and hide button */}

                            <button
                                type="button"
                                className="show-password"
                                onClick={() =>
                                    setShowPassword(prev => !prev)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                    </div>


                    {/* ==========================================
                        9. ACCOUNT OPTIONS
                    ========================================== */}

                    {/* 9.1 Account options container */}

                    <div className="login-options">

                        {/* 9.2 Remember Me section */}

                        <label className="remember-me">

                            {/* 9.2.1 Checkbox value update */}

                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={(e) =>
                                    setRemember(e.target.checked)
                                }
                            />

                            Remember me

                        </label>


                        {/* 9.3 Forgot Password button */}

                        <button
                            type="button"
                            className="login-link"
                            onClick={() => {

                                // 9.3.1 Forgot Password page open chestundi
                                if (onForgotPassword) {

                                    onForgotPassword();

                                } else {

                                    // 9.3.2 Page connect kakapothe message
                                    setMessage(
                                        "Password recovery is not connected yet."
                                    );
                                }
                            }}
                        >
                            Forgot Password?
                        </button>

                    </div>


                    {/* ==========================================
                        10. ERROR MESSAGE AND LOGIN BUTTON
                    ========================================== */}

                    {/* 10.1 Error unte matrame display chestundi */}

                    {message && (

                        <p className="login-error" role="alert">
                            {message}
                        </p>

                    )}


                    {/* 10.2 Login submit button */}

                    <button
                        type="submit"
                        className="login-submit"
                    >
                        {isAdmin ? "Admin Login" : "Sign In"}
                    </button>

                </form>


                {/* ==========================================
                    11. REGISTRATION SECTION
                ========================================== */}

                {/* 11.1 Customer ki matrame registration display */}

                {!isAdmin && (

                    <div className="register-section">

                        {/* 11.2 Registration message */}

                        <span>Don't have an account?</span>


                        {/* 11.3 Create Account button */}

                        <button
                            type="button"
                            className="login-link"
                            onClick={() => {

                                // 11.3.1 Registration page open chestundi
                                if (onRegister) {

                                    onRegister();

                                } else {

                                    // 11.3.2 Page connect kakapothe message
                                    setMessage(
                                        "Registration is not connected yet."
                                    );
                                }
                            }}
                        >
                            Create Account
                        </button>

                    </div>

                )}

            </div>

        </div>
    );
}


// ==========================================
// 12. EXPORT COMPONENT
// ==========================================

// 12.1 App.jsx lo import chesukovadaniki export
export default Login;