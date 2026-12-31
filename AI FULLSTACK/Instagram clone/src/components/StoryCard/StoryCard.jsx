// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Fallback image helper kosam
import { getFallbackImage } from "../../utils/helpers";

// 1.2 StoryCard styling kosam
import "./StoryCard.css";


// ==========================================
// 2. STORY CARD COMPONENT
// ==========================================

// 2.1 Circular story thumbnail with viewed/unviewed indicator
function StoryCard({ user, isViewed, onClick }) {
    // 2.1.1 Story button render
    return (
        <button
            type="button"
            className="story-card-btn"
            onClick={onClick}
            aria-label={`View story from ${user.username}`}
        >
            <div className={`story-ring ${isViewed ? "viewed" : "unviewed"}`}>
                <img
                    src={user.avatar}
                    alt={user.username}
                    className="story-avatar"
                    onError={(e) => {
                        e.currentTarget.src = getFallbackImage(user.username[0]?.toUpperCase() || "S");
                    }}
                />
            </div>
            <span className="story-username">{user.username}</span>
        </button>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Home stories strip lo use cheyadaniki
export default StoryCard;
