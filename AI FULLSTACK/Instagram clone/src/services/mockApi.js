// ==========================================
// 1. SIMULATED API DELAY HELPER
// ==========================================

// 1.1 Realistic loading states kosam short async delay simulate chestundi
export function simulateDelay(ms = 250) {
    // 1.1.1 Promise timeout return chestundi
    return new Promise((resolve) => {
        window.setTimeout(resolve, ms);
    });
}
