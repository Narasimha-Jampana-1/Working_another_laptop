// ==========================================
// 1. AUTHENTICATION VALIDATORS
// ==========================================

// 1.1 Email format valid ga unda leda ani check chestundi
export function isValidEmail(email) {
    // 1.1.1 Standard email regex pattern
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(String(email || "").trim());
}

// 1.2 Username rules (3-24 chars, letters, numbers, dots, underscores) check chestundi
export function isValidUsername(username) {
    // 1.2.1 Username regex check
    const pattern = /^[a-zA-Z0-9._]{3,24}$/;
    return pattern.test(String(username || "").trim());
}

// 1.3 Password minimum strength check (minimum 6 characters)
export function isValidPassword(password) {
    // 1.3.1 Length validation
    return typeof password === "string" && password.length >= 6;
}


// ==========================================
// 2. PROFILE & POST VALIDATORS
// ==========================================

// 2.1 Optional website URL valid format lo unda ani check chestundi
export function isValidUrl(url) {
    // 2.1.1 Empty URL allowed endukante website optional
    if (!url || !url.trim()) {
        return true;
    }

    // 2.1.2 URL constructor tho protocol check chestundi
    try {
        const parsed = new URL(url.trim());
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

// 2.2 Media file type and size (max 15MB) validate chestundi
export function validateMediaFile(file) {
    // 2.2.1 File missing check
    if (!file) {
        return { valid: false, error: "Please select a file." };
    }

    // 2.2.2 Allowed image and video MIME prefixes
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
        return { valid: false, error: "Only image and video files are supported." };
    }

    // 2.2.3 Max file size 15MB check
    const MAX_BYTES = 15 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
        return { valid: false, error: "File size must be under 15MB." };
    }

    // 2.2.4 Validation pass ayyindi
    return { valid: true, error: "" };
}
