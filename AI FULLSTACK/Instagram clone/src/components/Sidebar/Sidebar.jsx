// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

// 1.2 Lucide icons kosam
import {
    Home,
    Search,
    Compass,
    Film,
    MessageCircle,
    Bell,
    PlusSquare,
    User,
    Settings,
    Menu,
    Sun,
    Moon,
    LogOut,
    Bookmark,
    Heart
} from "lucide-react";

// 1.3 Auth, Theme, Posts, and Messages contexts kosam
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { usePosts } from "../../context/PostContext";
import { useMessages } from "../../context/MessageContext";

// 1.4 Sidebar styling kosam
import "./Sidebar.css";


// ==========================================
// 2. SIDEBAR COMPONENT
// ==========================================

// 2.1 Desktop persistent left navigation rail render chestundi
function Sidebar() {
    // 2.1.1 Context values and state
    const { currentUser, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { notifications } = usePosts();
    const { conversations } = useMessages();
    const [showMore, setShowMore] = useState(false);
    const navigate = useNavigate();

    // 2.1.2 Unread counts calculate chestundi
    const unreadNotifs = notifications.filter((n) => !n.read).length;
    const unreadMsgs = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

    // 2.1.3 Primary navigation items list
    const navItems = [
        { to: "/", label: "Home", icon: Home },
        { to: "/search", label: "Search", icon: Search },
        { to: "/explore", label: "Explore", icon: Compass },
        { to: "/reels", label: "Short Videos", icon: Film },
        { to: "/messages", label: "Messages", icon: MessageCircle, badge: unreadMsgs },
        { to: "/notifications", label: "Notifications", icon: Bell, badge: unreadNotifs },
        { to: "/create", label: "Create", icon: PlusSquare },
        { to: "/profile", label: "Profile", icon: User },
        { to: "/settings", label: "Settings", icon: Settings }
    ];

    // 2.1.4 Logout handler
    function handleLogout() {
        logout();
        navigate("/login");
    }

    // 2.1.5 Sidebar UI render
    return (
        <aside className="sidebar" aria-label="Primary Sidebar Navigation">
            {/* 2.1.5.1 Brand Logo Header */}
            <NavLink to="/" className="sidebar-brand">
                <img src="/icons/logo.svg" alt="SNR Social Logo" className="sidebar-logo-img" />
                <span className="sidebar-brand-text">SNR Social</span>
            </NavLink>

            {/* 2.1.5.2 Navigation Links */}
            <nav className="sidebar-nav">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/"}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span className="sidebar-icon-wrap">
                                <Icon size={22} />
                                {item.badge > 0 && (
                                    <span className="sidebar-badge">{item.badge > 9 ? "9+" : item.badge}</span>
                                )}
                            </span>
                            <span className="sidebar-link-label">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* 2.1.5.3 Bottom Theme Switcher & More Menu */}
            <div className="sidebar-footer">
                <button
                    type="button"
                    className="sidebar-link"
                    onClick={toggleTheme}
                    aria-label="Toggle light and dark theme"
                >
                    {theme === "light" ? <Moon size={22} /> : <Sun size={22} />}
                    <span className="sidebar-link-label">
                        {theme === "light" ? "Dark Mode" : "Light Mode"}
                    </span>
                </button>

                <div className="sidebar-more-wrap">
                    <button
                        type="button"
                        className="sidebar-link"
                        onClick={() => setShowMore((prev) => !prev)}
                        aria-expanded={showMore}
                    >
                        <Menu size={22} />
                        <span className="sidebar-link-label">More</span>
                    </button>

                    {showMore && (
                        <div className="sidebar-more-menu">
                            <NavLink to="/saved" onClick={() => setShowMore(false)}>
                                <Bookmark size={16} /> Saved Posts
                            </NavLink>
                            <NavLink to="/liked" onClick={() => setShowMore(false)}>
                                <Heart size={16} /> Liked Posts
                            </NavLink>
                            <NavLink to="/activity" onClick={() => setShowMore(false)}>
                                <Settings size={16} /> Activity History
                            </NavLink>
                            {currentUser && (
                                <button type="button" onClick={handleLogout} className="more-logout-btn">
                                    <LogOut size={16} /> Log out (@{currentUser.username})
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppShell lo use cheyadaniki
export default Sidebar;
