// ==========================================
// 1. RELATIVE TIME FORMATTING
// ==========================================

// 1.1 Timestamp ni human-readable relative string ga marchutundi (e.g. "2h ago")
export function formatTimeAgo(isoString) {
    // 1.1.1 Invalid date check
    if (!isoString) {
        return "";
    }

    // 1.1.2 Seconds difference calculate chestundi
    const date = new Date(isoString);
    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

    // 1.1.3 Very recent posts kosam
    if (diffSeconds < 60) {
        return "Just now";
    }

    // 1.1.4 Minutes check
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
        return `${diffMinutes}m ago`;
    }

    // 1.1.5 Hours check
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
        return `${diffHours}h ago`;
    }

    // 1.1.6 Days check
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) {
        return `${diffDays}d ago`;
    }

    // 1.1.7 Older dates kosam short month format
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
}


// ==========================================
// 2. DATE GROUPING HELPERS
// ==========================================

// 2.1 Notifications ni Today, This Week, Earlier groups ga divide chestundi
export function getDateGroup(isoString) {
    // 2.1.1 Milliseconds difference compute chestundi
    const diffHours = (Date.now() - new Date(isoString).getTime()) / (1000 * 60 * 60);

    // 2.1.2 24 hours lopala unte Today
    if (diffHours < 24) {
        return "Today";
    }

    // 2.1.3 7 days lopala unte This Week
    if (diffHours < 24 * 7) {
        return "This Week";
    }

    // 2.1.4 Migilinavi Earlier
    return "Earlier";
}


// ==========================================
// 3. STORY EXPIRATION CHECK
// ==========================================

// 3.1 Story 24 hours datinda leda ani check chestundi
export function isStoryExpired(createdAt) {
    // 3.1.1 24 hours in milliseconds
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    // 3.1.2 Elapsed time 24h ekkuva unte true return chestundi
    return Date.now() - new Date(createdAt).getTime() > TWENTY_FOUR_HOURS;
}
