// ==========================================
// 1. NUMBER & TEXT FORMATTING
// ==========================================

// 1.1 Large counts ni compact format lo chupistundi (e.g. 1250 -> 1.3K)
export function formatCount(num) {
    // 1.1.1 Non-number safety fallback
    const value = Number(num) || 0;

    // 1.1.2 Millions check
    if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
    }

    // 1.1.3 Thousands check
    if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
    }

    // 1.1.4 Standard number string
    return String(value);
}

// 1.2 Caption nunchi hashtags array extract chestundi
export function extractHashtags(text) {
    // 1.2.1 Empty string check
    if (!text) {
        return [];
    }

    // 1.2.2 Regex match tho #tags collect chestundi
    const matches = text.match(/#[a-zA-Z0-9_]+/g);
    return matches ? [...new Set(matches.map((tag) => tag.toLowerCase()))] : [];
}


// ==========================================
// 2. LOCAL FALLBACK & ID GENERATORS
// ==========================================

// 2.1 Unique demo IDs generate chestundi
export function generateId(prefix = "id") {
    // 2.1.1 Timestamp + random string combine chestundi
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// 2.2 Broken image unte local SVG fallback data URI return chestundi
export function getFallbackImage(label = "SNR Social") {
    // 2.2.1 Safe SVG markup encode chestundi
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#71717a" font-family="sans-serif" font-size="22">${label}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
