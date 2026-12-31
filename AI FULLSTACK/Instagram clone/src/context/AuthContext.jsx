// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React context and hooks kosam
import { createContext, useContext, useState } from "react";

// 1.2 Initial users demo dataset kosam
import initialUsers from "../dataset/users.json";

// 1.3 Storage helpers and ID generator kosam
import {
    loadFromStorage,
    saveToStorage,
    clearAppStorage
} from "../services/storageService";
import { simulateDelay } from "../services/mockApi";
import { generateId } from "../utils/helpers";


// ==========================================
// 2. AUTH CONTEXT CREATION
// ==========================================

// 2.1 Simulated authentication context
// NOTE: Idi frontend-only demo authentication. Real passwords ekkada store cheyamu.
const AuthContext = createContext(null);


// ==========================================
// 3. AUTH PROVIDER COMPONENT
// ==========================================

// 3.1 Demo users, current session, block/mute, and privacy settings manage chestundi
export function AuthProvider({ children }) {
    // 3.1.1 Users list LocalStorage lo load/save chestundi
    const [users, setUsers] = useState(() =>
        loadFromStorage("snr_users", initialUsers)
    );

    // 3.1.2 Active logged-in user ID (null ante logged out)
    const [currentUserId, setCurrentUserId] = useState(() =>
        loadFromStorage("snr_session_user_id", initialUsers[0].id)
    );

    // 3.1.3 Remembered username for login screen convenience
    const [rememberedUsername, setRememberedUsername] = useState(() =>
        loadFromStorage("snr_remembered_username", initialUsers[0].username)
    );

    // 3.1.4 Blocked and muted user IDs
    const [blockedIds, setBlockedIds] = useState(() =>
        loadFromStorage("snr_blocked_users", [])
    );
    const [mutedIds, setMutedIds] = useState(() =>
        loadFromStorage("snr_muted_users", [])
    );

    // 3.1.5 Notification and message preferences
    const [preferences, setPreferences] = useState(() =>
        loadFromStorage("snr_preferences", {
            likesNotif: true,
            commentsNotif: true,
            followsNotif: true,
            allowMessagesFrom: "everyone"
        })
    );

    // 3.1.6 Activity history log
    const [activityLog, setActivityLog] = useState(() =>
        loadFromStorage("snr_activity_log", [
            {
                id: "act_1",
                action: "Signed in to demo session",
                createdAt: new Date().toISOString()
            }
        ])
    );

    // 3.1.7 Current user object lookup
    const currentUser = users.find((u) => u.id === currentUserId) || null;


    // ==========================================
    // 4. STORAGE SYNC HELPERS
    // ==========================================

    // 4.1 Users state update chesi LocalStorage lo persist chestundi
    function updateUsersState(nextUsers) {
        setUsers(nextUsers);
        saveToStorage("snr_users", nextUsers);
    }

    // 4.2 Activity log lo new entry add chestundi
    function logActivity(action) {
        setActivityLog((prev) => {
            const next = [
                { id: generateId("act"), action, createdAt: new Date().toISOString() },
                ...prev
            ].slice(0, 60);
            saveToStorage("snr_activity_log", next);
            return next;
        });
    }


    // ==========================================
    // 5. AUTHENTICATION ACTIONS (SIMULATED)
    // ==========================================

    // 5.1 Simulated login with username or email (no real password stored)
    async function login(identifier, remember = true) {
        await simulateDelay(350);
        const query = identifier.trim().toLowerCase();

        // 5.1.1 Username or email match check
        const found = users.find(
            (u) =>
                u.username.toLowerCase() === query ||
                u.email.toLowerCase() === query
        );

        if (!found) {
            return { ok: false, error: "No demo account found with that username or email." };
        }

        // 5.1.2 Session persist chestundi
        setCurrentUserId(found.id);
        saveToStorage("snr_session_user_id", found.id);

        // 5.1.3 Remember username option
        if (remember) {
            setRememberedUsername(found.username);
            saveToStorage("snr_remembered_username", found.username);
        }

        logActivity(`Logged in as @${found.username}`);
        return { ok: true, user: found };
    }

    // 5.2 Simulated registration (creates a new local demo user)
    async function register({ fullName, username, email }) {
        await simulateDelay(350);
        const cleanUsername = username.trim().toLowerCase();
        const cleanEmail = email.trim().toLowerCase();

        // 5.2.1 Duplicate check
        const exists = users.some(
            (u) =>
                u.username.toLowerCase() === cleanUsername ||
                u.email.toLowerCase() === cleanEmail
        );
        if (exists) {
            return { ok: false, error: "Username or email is already in use." };
        }

        // 5.2.2 New demo user object create chestundi
        const newUser = {
            id: generateId("u"),
            username: cleanUsername,
            fullName: fullName.trim(),
            email: cleanEmail,
            avatar: "/images/avatars/u1.svg",
            bio: "New member on SNR Social.",
            website: "",
            verified: false,
            isPrivate: false,
            category: "Lifestyle",
            followers: [],
            following: [],
            followersCount: 0,
            followingCount: 0
        };

        const nextUsers = [newUser, ...users];
        updateUsersState(nextUsers);
        setCurrentUserId(newUser.id);
        saveToStorage("snr_session_user_id", newUser.id);
        logActivity(`Created demo account @${newUser.username}`);

        return { ok: true, user: newUser };
    }

    // 5.3 Switch between quick demo accounts
    function switchAccount(userId) {
        const target = users.find((u) => u.id === userId);
        if (!target) {
            return;
        }
        setCurrentUserId(target.id);
        saveToStorage("snr_session_user_id", target.id);
        logActivity(`Switched demo account to @${target.username}`);
    }

    // 5.4 Logout action
    function logout() {
        logActivity(`Logged out from @${currentUser?.username || "demo"}`);
        setCurrentUserId(null);
        saveToStorage("snr_session_user_id", null);
    }


    // ==========================================
    // 6. PROFILE, FOLLOW & PRIVACY ACTIONS
    // ==========================================

    // 6.1 Current user profile fields update chestundi
    function updateProfile(updates) {
        if (!currentUser) {
            return;
        }
        const nextUsers = users.map((u) =>
            u.id === currentUser.id ? { ...u, ...updates } : u
        );
        updateUsersState(nextUsers);
        logActivity("Updated profile details");
    }

    // 6.2 Follow or unfollow target user
    function toggleFollow(targetUserId) {
        if (!currentUser || currentUser.id === targetUserId) {
            return;
        }

        const isFollowing = currentUser.following.includes(targetUserId);

        // 6.2.1 Both current user and target user counts sync chestundi
        const nextUsers = users.map((u) => {
            if (u.id === currentUser.id) {
                const nextFollowing = isFollowing
                    ? u.following.filter((id) => id !== targetUserId)
                    : [...u.following, targetUserId];
                return {
                    ...u,
                    following: nextFollowing,
                    followingCount: Math.max(0, u.followingCount + (isFollowing ? -1 : 1))
                };
            }

            if (u.id === targetUserId) {
                const nextFollowers = isFollowing
                    ? u.followers.filter((id) => id !== currentUser.id)
                    : [...u.followers, currentUser.id];
                return {
                    ...u,
                    followers: nextFollowers,
                    followersCount: Math.max(0, u.followersCount + (isFollowing ? -1 : 1))
                };
            }

            return u;
        });

        updateUsersState(nextUsers);
        logActivity(isFollowing ? "Unfollowed a user" : "Followed a user");
    }

    // 6.3 Block or unblock user
    function toggleBlock(targetUserId) {
        setBlockedIds((prev) => {
            const exists = prev.includes(targetUserId);
            const next = exists
                ? prev.filter((id) => id !== targetUserId)
                : [...prev, targetUserId];
            saveToStorage("snr_blocked_users", next);
            return next;
        });
    }

    // 6.4 Mute or unmute user
    function toggleMute(targetUserId) {
        setMutedIds((prev) => {
            const exists = prev.includes(targetUserId);
            const next = exists
                ? prev.filter((id) => id !== targetUserId)
                : [...prev, targetUserId];
            saveToStorage("snr_muted_users", next);
            return next;
        });
    }

    // 6.5 Preferences update
    function updatePreferences(updates) {
        setPreferences((prev) => {
            const next = { ...prev, ...updates };
            saveToStorage("snr_preferences", next);
            return next;
        });
    }

    // 6.6 Reset all demo data back to initial dataset
    function resetDemoData() {
        clearAppStorage();
        window.location.reload();
    }


    // ==========================================
    // 7. PROVIDER RETURN
    // ==========================================

    return (
        <AuthContext.Provider
            value={{
                users,
                currentUser,
                rememberedUsername,
                blockedIds,
                mutedIds,
                preferences,
                activityLog,
                login,
                register,
                switchAccount,
                logout,
                updateProfile,
                toggleFollow,
                toggleBlock,
                toggleMute,
                updatePreferences,
                logActivity,
                resetDemoData
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}


// ==========================================
// 8. CUSTOM HOOK EXPORT
// ==========================================

// 8.1 Components lo auth state access cheyadaniki
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
}
