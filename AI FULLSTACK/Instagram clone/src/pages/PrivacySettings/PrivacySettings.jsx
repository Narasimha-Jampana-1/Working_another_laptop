// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router navigation and icon kosam
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// 1.2 Auth and Post contexts kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";

// 1.3 Styling kosam
import "./PrivacySettings.css";


// ==========================================
// 2. PRIVACY SETTINGS PAGE
// ==========================================

// 2.1 Simulated privacy, notification, message, and muted user controls
function PrivacySettings() {
    // 2.1.1 Contexts and navigation
    const {
        users,
        currentUser,
        mutedIds,
        preferences,
        updateProfile,
        updatePreferences,
        toggleMute
    } = useAuth();
    const { showToast } = usePosts();
    const navigate = useNavigate();

    const mutedUsers = users.filter((u) => mutedIds.includes(u.id));

    // 2.1.2 PrivacySettings JSX
    return (
        <div className="page-container privacy-page">
            <header className="privacy-header">
                <button type="button" className="btn-secondary" onClick={() => navigate("/settings")}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Privacy & Preferences</h1>
            </header>

            <p className="privacy-demo-note">
                Note: All privacy toggles are simulated in your browser until a backend is connected.
            </p>

            <section className="card-surface privacy-card">
                <h2>Account Privacy</h2>
                <label className="privacy-toggle-row">
                    <span>Demo Private Account</span>
                    <input
                        type="checkbox"
                        checked={Boolean(currentUser?.isPrivate)}
                        onChange={(e) => {
                            updateProfile({ isPrivate: e.target.checked });
                            showToast("Privacy setting updated (demo).", "success");
                        }}
                    />
                </label>
            </section>

            <section className="card-surface privacy-card">
                <h2>Notification Preferences</h2>
                <label className="privacy-toggle-row">
                    <span>Likes notifications</span>
                    <input
                        type="checkbox"
                        checked={preferences.likesNotif}
                        onChange={(e) => updatePreferences({ likesNotif: e.target.checked })}
                    />
                </label>
                <label className="privacy-toggle-row">
                    <span>Comments notifications</span>
                    <input
                        type="checkbox"
                        checked={preferences.commentsNotif}
                        onChange={(e) => updatePreferences({ commentsNotif: e.target.checked })}
                    />
                </label>
                <label className="privacy-toggle-row">
                    <span>Follows notifications</span>
                    <input
                        type="checkbox"
                        checked={preferences.followsNotif}
                        onChange={(e) => updatePreferences({ followsNotif: e.target.checked })}
                    />
                </label>
            </section>

            <section className="card-surface privacy-card">
                <h2>Message Preferences</h2>
                <select
                    value={preferences.allowMessagesFrom}
                    onChange={(e) => updatePreferences({ allowMessagesFrom: e.target.value })}
                    aria-label="Who can message you"
                >
                    <option value="everyone">Allow messages from everyone</option>
                    <option value="followers">Followers only</option>
                    <option value="nobody">No one</option>
                </select>
            </section>

            <section className="card-surface privacy-card">
                <h2>Muted Users ({mutedUsers.length})</h2>
                {mutedUsers.length === 0 ? (
                    <p className="privacy-muted-empty">No muted users.</p>
                ) : (
                    mutedUsers.map((u) => (
                        <div key={u.id} className="privacy-toggle-row">
                            <span>@{u.username}</span>
                            <button type="button" className="btn-secondary" onClick={() => toggleMute(u.id)}>
                                Unmute
                            </button>
                        </div>
                    ))
                )}
            </section>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default PrivacySettings;
