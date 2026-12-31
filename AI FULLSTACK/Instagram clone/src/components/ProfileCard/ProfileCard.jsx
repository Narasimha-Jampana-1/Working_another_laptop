// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router link and icons kosam
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";

// 1.2 Auth context and fallback helper kosam
import { useAuth } from "../../context/AuthContext";
import { getFallbackImage } from "../../utils/helpers";

// 1.3 Styling kosam
import "./ProfileCard.css";


// ==========================================
// 2. PROFILE CARD COMPONENT
// ==========================================

// 2.1 User row card with follow/unfollow action
function ProfileCard({ user, subtitle }) {
    // 2.1.1 Auth context state
    const { currentUser, toggleFollow } = useAuth();
    const isSelf = currentUser?.id === user.id;
    const isFollowing = currentUser?.following?.includes(user.id);

    // 2.1.2 Profile card JSX
    return (
        <div className="profile-row-card">
            <Link to={isSelf ? "/profile" : `/user/${user.username}`} className="profile-row-info">
                <img
                    src={user.avatar}
                    alt={user.username}
                    className="profile-row-avatar"
                    onError={(e) => {
                        e.currentTarget.src = getFallbackImage(user.username[0]?.toUpperCase() || "U");
                    }}
                />
                <div className="profile-row-text">
                    <div className="profile-row-username">
                        <span>{user.username}</span>
                        {user.verified && (
                            <span className="verified-badge" title="Demo verified">
                                <BadgeCheck size={14} />
                            </span>
                        )}
                    </div>
                    <span className="profile-row-sub">{subtitle || user.fullName}</span>
                </div>
            </Link>

            {!isSelf && (
                <button
                    type="button"
                    className={isFollowing ? "btn-secondary profile-row-btn" : "btn-primary profile-row-btn"}
                    onClick={() => toggleFollow(user.id)}
                >
                    {isFollowing ? "Following" : "Follow"}
                </button>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Feed recommendations and Followers/Following lists lo use cheyadaniki
export default ProfileCard;
