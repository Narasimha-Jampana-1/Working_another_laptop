// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React context and hooks kosam
import { createContext, useContext, useEffect } from "react";

// 1.2 LocalStorage custom hook kosam
import { useLocalStorage } from "../hooks/useLocalStorage";


// ==========================================
// 2. THEME CONTEXT CREATION
// ==========================================

// 2.1 Theme context object create chestundi
const ThemeContext = createContext(null);


// ==========================================
// 3. THEME PROVIDER COMPONENT
// ==========================================

// 3.1 App mottaniki Light/Dark theme state provide chestundi
export function ThemeProvider({ children }) {
    // 3.1.1 Selected theme LocalStorage lo persist chestundi
    const [theme, setTheme] = useLocalStorage("snr_theme", "light");

    // 3.1.2 HTML root element ki data-theme attribute apply chestundi
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    // 3.1.3 Light <-> Dark toggle function
    function toggleTheme() {
        setTheme((prev) => (prev === "light" ? "dark" : "light"));
    }

    // 3.1.4 Context provider return
    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}


// ==========================================
// 4. CUSTOM HOOK EXPORT
// ==========================================

// 4.1 Any component lo theme access cheyadaniki
export function useTheme() {
    // 4.1.1 Context value read chestundi
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used inside ThemeProvider");
    }
    return context;
}
