// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router hooks kosam
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { BadgeCheck, Grid, Film, ShieldAlert, Ban } from "lucide-react";

// 1.3 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { useMessages } from "../../context/MessageContext";
import { formatCount } from "../../utils/helpers";

// 1.4 Styling kosam
import "./UserProfile.css";


// ==========================================
// 2. OTHER USER PROFILE PAGE
// ==========================================

// 2.1 Public profile view for other demo users with Follow, Message, Block, Report
function UserProfile() {
    // 2.1.1 Params and contexts
    const { username } = useParams();
    const navigate = useNavigate();
    const { users, currentUser, blockedIds, toggleFollow, toggleBlock } = useAuth();
    const { posts, videos, showToast } = usePosts();
    const { createConversation } = useMessages();

    const [tab, setTab] = useState("posts");

    const target = users.find((u) => u.username === username);

    if (!target) {
        return (
            <div className="page-container card-surface empty-state">
                <h2>User not found</h2>
                <Link to="/explore" className="btn-primary">
                    Explore Creators
                </Link>
            </div>
        );
    }

    const isFollowing = currentUser?.following?.includes(target.id);
    const isBlocked = blockedIds.includes(target.id);
    const userPosts = posts.filter((p) => p.userId === target.id && !p.isArchived);
    const userVideos = videos.filter((v) => v.userId === target.id);

    // 2.1.2 Message user handler
    function handleMessage() {
        const conv = createConversation({
            participantIds: [currentUser.id, target.id],
            isGroup: false,
            name: target.fullName
        });
        navigate(`/messages/${conv.id}`);
    }

    // 2.1.3 UserProfile JSX
    return (
        <div className="page-container user-profile-page">
            <header className="card-surface profile-header-card">
                <img src={target.avatar} alt={target.username} className="profile-big-avatar" />

                <div className="profile-info-col">
                    <div className="profile-top-actions">
                        <div className="profile-handle-row">
                            <h1>{target.username}</h1>
                            {target.verified && (
                                <span className="verified-badge">
                                    <BadgeCheck size={18} />
                                </span>
                            )}
                        </div>
                        <div className="profile-btn-group">
                            <button
                                type="button"
                                className={isFollowing ? "btn-secondary" : "btn-primary"}
                                onClick={() => toggleFollow(target.id)}
                            >
                                {isFollowing ? "Following" : "Follow"}
                            </button>
                            <button type="button" className="btn-secondary" onClick={handleMessage}>
                                Message
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => {
                                    toggleBlock(target.id);
                                    showToast(isBlocked ? "User unblocked" : "User blocked", "info");
                                }}
                                aria-label="Block user"
                                title={isBlocked ? "Unblock" : "Block"}
                            >
                                <Ban size={15} />
                            </button>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => showToast("User reported (demo).", "info")}
                                aria-label="Report user"
                                title="Report"
                            >
                                <ShieldAlert size={15} />
                            </button>
                        </div>
                    </div>

                    <div className="profile-stats-row">
                        <span>
                            <strong>{userPosts.length}</strong> posts
                        </span>
                        <Link to={`/followers/${target.username}`}>
                            <strong>{formatCount(target.followersCount)}</strong> followers
                        </Link>
                        <Link to={`/following/${target.username}`}>
                            <strong>{formatCount(target.followingCount)}</strong> following
                        </Link>
                    </div>

                    <div className="profile-bio-block">
                        <strong>{target.fullName}</strong>
                        <p>{target.bio}</p>
                    </div>
                </div>
            </header>

            {isBlocked ? (
                <div className="card-surface empty-state">
                    <p>You blocked @{target.username}. Unblock to view their posts.</p>
                </div>
            ) : (
                <>
                    <div className="profile-tabs-bar">
                        <button
                            type="button"
                            className={`profile-tab-btn ${tab === "posts" ? "active" : ""}`}
                            onClick={() => setTab("posts")}
                        >
                            <Grid size={16} /> Posts
                        </button>
                        <button
                            type="button"
                            className={`profile-tab-btn ${tab === "videos" ? "active" : ""}`}
                            onClick={() => setTab("videos")}
                        >
                            <Film size={16} /> Short Videos
                        </button>
                    </div>

                    {tab === "posts" ? (
                        <div className="profile-posts-grid">
                            {userPosts.map((p) => (
                                <Link key={p.id} to={`/post/${p.id}`} className="profile-post-tile">
                                    <img src={p.images[0]} alt={p.caption} />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="profile-posts-grid">
                            {userVideos.map((v) => (
                                <Link
                                    key={v.id}
                                    to="/reels"
                                    className="profile-video-tile"
                                    style={{
                                        background: `linear-gradient(135deg, ${v.colors[0]}, ${v.colors[1]})`
                                    }}
                                >
                                    <span>{v.title}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default UserProfile;
