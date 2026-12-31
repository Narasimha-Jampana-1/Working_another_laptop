// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and effect hooks kosam
import { useState, useEffect } from "react";

// 1.2 Storage service helpers kosam
import { loadFromStorage, saveToStorage } from "../services/storageService";


// ==========================================
// 2. USE LOCAL STORAGE HOOK
// ==========================================

// 2.1 State ni LocalStorage tho automatic ga sync chese custom hook
export function useLocalStorage(key, initialValue) {
    // 2.1.1 Initial value ni storage nunchi lazy load chestundi
    const [storedValue, setStoredValue] = useState(() =>
        loadFromStorage(key, initialValue)
    );

    // 2.1.2 Value change ayinappudu storage lo save chestundi
    useEffect(() => {
        saveToStorage(key, storedValue);
    }, [key, storedValue]);

    // 2.1.3 State pair return chestundi
    return [storedValue, setStoredValue];
}
