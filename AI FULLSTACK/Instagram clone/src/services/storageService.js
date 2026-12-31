// ==========================================
// 1. LOCAL STORAGE SERVICE
// ==========================================

// 1.1 Safe JSON read from LocalStorage
export function loadFromStorage(key, fallbackValue) {
    // 1.1.1 Error handling block for corrupted JSON or disabled storage
    try {
        // 1.1.1.1 Key value fetch chestundi
        const raw = window.localStorage.getItem(key);

        // 1.1.1.2 Value lekapothe fallback return chestundi
        if (raw === null) {
            return fallbackValue;
        }

        // 1.1.1.3 Valid JSON parse chesi return chestundi
        return JSON.parse(raw);
    } catch {
        return fallbackValue;
    }
}

// 1.2 Safe JSON write to LocalStorage
export function saveToStorage(key, value) {
    // 1.2.1 QuotaExceededError handle cheyadaniki try-catch
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return { ok: true, error: "" };
    } catch (error) {
        return {
            ok: false,
            error: error?.message || "LocalStorage quota exceeded."
        };
    }
}

// 1.3 Single key remove cheyadaniki
export function removeFromStorage(key) {
    // 1.3.1 Safe removal
    try {
        window.localStorage.removeItem(key);
    } catch {
        // Ignore storage access failures
    }
}

// 1.4 Anni SNR Social demo keys clear cheyadaniki (Reset Demo Data)
export function clearAppStorage() {
    // 1.4.1 Prefix match ayye keys anni remove chestundi
    try {
        const keysToDelete = [];
        for (let i = 0; i < window.localStorage.length; i += 1) {
            const key = window.localStorage.key(i);
            if (key && key.startsWith("snr_")) {
                keysToDelete.push(key);
            }
        }
        keysToDelete.forEach((key) => window.localStorage.removeItem(key));
    } catch {
        // Ignore storage access failures
    }
}
