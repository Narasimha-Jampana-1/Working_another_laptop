// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks kosam
import { useState, useEffect } from "react";


// ==========================================
// 2. USE DEBOUNCE HOOK
// ==========================================

// 2.1 Rapid input changes ni delay chesi performance improve chestundi
export function useDebounce(value, delay = 300) {
    // 2.1.1 Debounced value state
    const [debouncedValue, setDebouncedValue] = useState(value);

    // 2.1.2 Timer setup and cleanup
    useEffect(() => {
        // 2.1.2.1 Delay tarvata value update chestundi
        const timer = window.setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // 2.1.2.2 Cleanup previous timer
        return () => window.clearTimeout(timer);
    }, [value, delay]);

    // 2.1.3 Debounced value return chestundi
    return debouncedValue;
}
