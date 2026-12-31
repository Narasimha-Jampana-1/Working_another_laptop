// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Vitest test utilities and React Testing Library kosam
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// 1.2 App and utility functions kosam
import App from "../src/App";
import { isValidEmail, isValidUsername, isValidPassword } from "../src/utils/validation";
import { isStoryExpired, formatTimeAgo } from "../src/utils/formatDate";
import { formatCount, extractHashtags } from "../src/utils/helpers";


// ==========================================
// 2. UTILITY UNIT TESTS
// ==========================================

// 2.1 Validation, date, and helper tests
describe("Utility Functions", () => {
    // 2.1.1 Email and username validators
    it("validates email, username, and password rules", () => {
        expect(isValidEmail("aarav@snrsocial.demo")).toBe(true);
        expect(isValidEmail("invalid-email")).toBe(false);
        expect(isValidUsername("aarav.dev")).toBe(true);
        expect(isValidUsername("a")).toBe(false);
        expect(isValidPassword("demo123")).toBe(true);
        expect(isValidPassword("123")).toBe(false);
    });

    // 2.1.2 Story 24-hour expiration calculation
    it("detects expired vs active stories", () => {
        const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
        const thirtyHoursAgo = new Date(Date.now() - 30 * 3600 * 1000).toISOString();
        expect(isStoryExpired(twoHoursAgo)).toBe(false);
        expect(isStoryExpired(thirtyHoursAgo)).toBe(true);
        expect(formatTimeAgo(twoHoursAgo)).toBe("2h ago");
    });

    // 2.1.3 Formatting and hashtag extraction
    it("formats counts and extracts hashtags", () => {
        expect(formatCount(1500)).toBe("1.5K");
        expect(extractHashtags("Hello #React #SNRSocial #react")).toEqual([
            "#react",
            "#snrsocial"
        ]);
    });
});


// ==========================================
// 3. APPLICATION INTEGRATION TESTS
// ==========================================

// 3.1 Core UI rendering and interaction tests
describe("SNR Social App Integration", () => {
    // 3.1.1 Clean LocalStorage before each test
    beforeEach(() => {
        window.localStorage.clear();
        window.history.pushState({}, "", "/");
    });

    // 3.1.2 Home feed renders stories and posts
    it("renders Home feed with Stories and For You / Following tabs", async () => {
        render(<App />);
        expect(await screen.findByText("Add Story")).toBeInTheDocument();
        expect(screen.getByText("For You")).toBeInTheDocument();
        expect(screen.getByText("Following")).toBeInTheDocument();
    });

    // 3.1.3 Theme toggle updates data-theme attribute
    it("toggles Light and Dark theme", async () => {
        render(<App />);
        const themeBtn = await screen.findByLabelText("Toggle light and dark theme");
        fireEvent.click(themeBtn);
        expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });

    // 3.1.4 Unknown route renders 404 NotFound page
    it("renders 404 Not Found for unknown routes", async () => {
        window.history.pushState({}, "", "/non-existent-route");
        render(<App />);
        expect(await screen.findByText("Page Not Found")).toBeInTheDocument();
    });

    // 3.1.5 Navigating to Search filters accounts dynamically
    it("navigates to Search and filters demo accounts", async () => {
        window.history.pushState({}, "", "/search");
        render(<App />);
        const input = await screen.findByPlaceholderText(
            "Search usernames, names, #hashtags, or captions..."
        );
        fireEvent.change(input, { target: { value: "aarav.dev" } });
        expect(await screen.findByText("aarav.dev", {}, { timeout: 1500 })).toBeInTheDocument();
    });
});
