// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router links kosam
import { Link } from "react-router-dom";

// 1.2 Mobile top bar icons kosam
import { Search, Bell, MessageCircle, Sun, Moon } from "lucide-react";

// 1.3 Context hooks kosam
import { useTheme } from "../../context/ThemeContext";
import { usePosts } from "../../context/PostContext";
import { useMessages } from "../../context/MessageContext";

// 1.4 Navbar styling kosam
import "./Navbar.css";


// ==========================================
// 2. MOBILE NAVBAR COMPONENT
// ==========================================

// 2.1 Mobile screens lo compact top header render chestundi
function Navbar() {
    // 2.1.1 Theme and unread counts
    const { theme, toggleTheme } = useTheme();
    const { notifications } = usePosts();
    const { conversations } = useMessages();

    const unreadNotifs = notifications.filter((n) => !n.read).length;
    const unreadMsgs = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

    // 2.1.2 Top mobile bar JSX
    return (
        <header className="mobile-navbar">
            <Link to="/" className="mobile-brand">
                <img src="/icons/logo.svg" alt="SNR Social" />
                <span>SNR Social</span>
            </Link>

            <div className="mobile-nav-actions">
                <Link to="/search" aria-label="Search" className="mobile-icon-btn">
                    <Search size={20} />
                </Link>
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    className="mobile-icon-btn"
                >
                    {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <Link to="/notifications" aria-label="Notifications" className="mobile-icon-btn">
                    <Bell size={20} />
                    {unreadNotifs > 0 && <span className="mobile-dot" />}
                </Link>
                <Link to="/messages" aria-label="Messages" className="mobile-icon-btn">
                    <MessageCircle size={20} />
                    {unreadMsgs > 0 && <span className="mobile-dot" />}
                </Link>
            </div>
        </header>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppShell lo use cheyadaniki
export default Navbar;
