// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// 1.2 Contexts, services, and validators kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { fileToDataUrl } from "../../services/mediaService";
import { isValidUsername, isValidUrl } from "../../utils/validation";

// 1.3 Styling kosam
import "./EditProfile.css";


// ==========================================
// 2. EDIT PROFILE PAGE
// ==========================================

// 2.1 Profile form with live preview and validation
function EditProfile() {
    // 2.1.1 Contexts and navigation
    const { currentUser, updateProfile } = useAuth();
    const { showToast } = usePosts();
    const navigate = useNavigate();

    // 2.1.2 Form state
    const [avatar, setAvatar] = useState(currentUser?.avatar || "");
    const [fullName, setFullName] = useState(currentUser?.fullName || "");
    const [username, setUsername] = useState(currentUser?.username || "");
    const [bio, setBio] = useState(currentUser?.bio || "");
    const [website, setWebsite] = useState(currentUser?.website || "");
    const [error, setError] = useState("");

    // 2.1.3 Avatar file upload
    async function handleAvatarChange(e) {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        const url = await fileToDataUrl(file);
        setAvatar(url);
    }

    // 2.1.4 Save profile updates
    function handleSave(e) {
        e.preventDefault();
        setError("");

        if (!fullName.trim()) {
            setError("Name cannot be empty.");
            return;
        }
        if (!isValidUsername(username)) {
            setError("Username must be 3-24 characters (letters, numbers, . or _).");
            return;
        }
        if (!isValidUrl(website)) {
            setError("Website must start with http:// or https://");
            return;
        }

        updateProfile({
            avatar,
            fullName: fullName.trim(),
            username: username.trim().toLowerCase(),
            bio: bio.trim(),
            website: website.trim()
        });
        showToast("Profile updated!", "success");
        navigate("/profile");
    }

    // 2.1.5 EditProfile JSX
    return (
        <div className="page-container edit-profile-page">
            <h1>Edit Profile</h1>

            <div className="edit-profile-grid">
                <form onSubmit={handleSave} className="card-surface edit-profile-form">
                    {error && (
                        <div className="edit-error" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="edit-avatar-row">
                        <img src={avatar} alt={username} />
                        <label className="btn-secondary edit-avatar-btn">
                            Change Photo
                            <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
                        </label>
                    </div>

                    <div className="edit-field">
                        <label htmlFor="ep-name">Full Name</label>
                        <input
                            id="ep-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="ep-username">Username</label>
                        <input
                            id="ep-username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="ep-bio">Biography</label>
                        <textarea
                            id="ep-bio"
                            rows={3}
                            maxLength={160}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="ep-web">Website</label>
                        <input
                            id="ep-web"
                            type="url"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            placeholder="https://example.com"
                        />
                    </div>

                    <div className="edit-actions-row">
                        <button type="button" className="btn-secondary" onClick={() => navigate("/profile")}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            Save Changes
                        </button>
                    </div>
                </form>

                {/* Live Preview Card */}
                <aside className="card-surface edit-preview-card">
                    <h3>Live Preview</h3>
                    <img src={avatar} alt={username} className="preview-avatar" />
                    <strong>@{username || "username"}</strong>
                    <span>{fullName || "Your Name"}</span>
                    <p>{bio || "Your bio will appear here..."}</p>
                </aside>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default EditProfile;
