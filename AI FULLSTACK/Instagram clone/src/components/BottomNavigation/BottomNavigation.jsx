// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router links kosam
import { NavLink } from "react-router-dom";

// 1.2 Bottom tab icons kosam
import { Home, Compass, PlusSquare, Film, User } from "lucide-react";

// 1.3 Styling kosam
import "./BottomNavigation.css";


// ==========================================
// 2. BOTTOM NAVIGATION COMPONENT
// ==========================================

// 2.1 Mobile touch-friendly bottom tab bar render chestundi
function BottomNavigation() {
    // 2.1.1 Tabs config
    const tabs = [
        { to: "/", icon: Home, label: "Home" },
        { to: "/explore", icon: Compass, label: "Explore" },
        { to: "/create", icon: PlusSquare, label: "Create" },
        { to: "/reels", icon: Film, label: "Reels" },
        { to: "/profile", icon: User, label: "Profile" }
    ];

    // 2.1.2 Bottom bar JSX
    return (
        <nav className="bottom-nav" aria-label="Mobile Bottom Navigation">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <NavLink
                        key={tab.to}
                        to={tab.to}
                        end={tab.to === "/"}
                        aria-label={tab.label}
                        className={({ isActive }) =>
                            `bottom-nav-item ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={23} />
                    </NavLink>
                );
            })}
        </nav>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppShell lo use cheyadaniki
export default BottomNavigation;
