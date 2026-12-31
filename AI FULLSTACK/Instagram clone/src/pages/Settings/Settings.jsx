// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router links and navigation kosam
import { Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import {
    User,
    Shield,
    Ban,
    History,
    Bookmark,
    HelpCircle,
    Sun,
    Moon,
    RotateCcw,
    LogOut
} from "lucide-react";

// 1.3 Contexts kosam
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

// 1.4 Styling kosam
import "./Settings.css";


// ==========================================
// 2. SETTINGS PAGE
// ==========================================

// 2.1 Central settings hub with theme toggle, account switch, and reset demo data
function Settings() {
    // 2.1.1 Contexts and navigation
    const { users, currentUser, switchAccount, logout, resetDemoData } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    // 2.1.2 Settings menu items
    const links = [
        { to: "/edit-profile", label: "Edit Account", icon: User },
        { to: "/settings/privacy", label: "Privacy & Preferences", icon: Shield },
        { to: "/settings/blocked", label: "Blocked Users", icon: Ban },
        { to: "/activity", label: "Activity History", icon: History },
        { to: "/saved", label: "Saved Content", icon: Bookmark },
        { to: "/help", label: "Help & Support", icon: HelpCircle }
    ];

    // 2.1.3 Settings JSX
    return (
        <div className="page-container settings-page">
            <h1>Settings</h1>

            <section className="card-surface settings-card">
                <h2>Appearance</h2>
                <div className="settings-row">
                    <span>Theme Mode ({theme === "light" ? "Light" : "Dark"})</span>
                    <button type="button" className="btn-secondary" onClick={toggleTheme}>
                        {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
                        Switch to {theme === "light" ? "Dark" : "Light"}
                    </button>
                </div>
            </section>

            <section className="card-surface settings-card">
                <h2>Account & Privacy</h2>
                <div className="settings-links-list">
                    {links.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link key={item.to} to={item.to} className="settings-nav-row">
                                <Icon size={18} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="card-surface settings-card">
                <h2>Switch Demo Account</h2>
                <div className="settings-switch-grid">
                    {users.slice(0, 4).map((u) => (
                        <button
                            key={u.id}
                            type="button"
                            className={`btn-secondary ${u.id === currentUser?.id ? "active-account-btn" : ""}`}
                            onClick={() => switchAccount(u.id)}
                        >
                            @{u.username}
                        </button>
                    ))}
                </div>
            </section>

            <section className="card-surface settings-card settings-danger-zone">
                <button type="button" className="btn-secondary" onClick={resetDemoData}>
                    <RotateCcw size={16} /> Reset All Demo Data
                </button>
                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                        logout();
                        navigate("/login");
                    }}
                >
                    <LogOut size={16} /> Log Out
                </button>
            </section>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Settings;
