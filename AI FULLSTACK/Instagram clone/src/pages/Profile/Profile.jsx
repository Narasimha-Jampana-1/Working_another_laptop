// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router links kosam
import { useState } from "react";
import { Link } from "react-router-dom";

// 1.2 Icons kosam
import { Grid, Film, Bookmark, Tag, Share2, BadgeCheck, Archive } from "lucide-react";

// 1.3 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { formatCount } from "../../utils/helpers";

// 1.4 Styling kosam
import "./Profile.css";


// ==========================================
// 2. MY PROFILE PAGE
// ==========================================

// 2.1 Current user profile with highlights, tabs, and quick links
function Profile() {
    // 2.1.1 Contexts read chestundi
    const { currentUser } = useAuth();
    const { posts, videos, savedPostIds, showToast } = usePosts();
    const [tab, setTab] = useState("posts");

    if (!currentUser) {
        return null;
    }

    // 2.1.2 User-specific posts, videos, and saved posts
    const myPosts = posts.filter((p) => p.userId === currentUser.id && !p.isArchived);
    const myVideos = videos.filter((v) => v.userId === currentUser.id);
    const mySaved = posts.filter((p) => savedPostIds.includes(p.id));
    const taggedPosts = posts.filter((p) =>
        p.caption?.toLowerCase().includes(`@${currentUser.username.toLowerCase()}`)
    );

    // 2.1.3 Share profile URL helper
    function handleShareProfile() {
        const url = `${window.location.origin}/user/${currentUser.username}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).catch(() => {});
        }
        showToast("Profile link copied!", "success");
    }

    // 2.1.4 Profile UI render
    return (
        <div className="page-container profile-page">
            <header className="card-surface profile-header-card">
                <img src={currentUser.avatar} alt={currentUser.username} className="profile-big-avatar" />

                <div className="profile-info-col">
                    <div className="profile-top-actions">
                        <div className="profile-handle-row">
                            <h1>{currentUser.username}</h1>
                            {currentUser.verified && (
                                <span className="verified-badge">
                                    <BadgeCheck size={18} />
                                </span>
                            )}
                        </div>
                        <div className="profile-btn-group">
                            <Link to="/edit-profile" className="btn-secondary">
                                Edit Profile
                            </Link>
                            <button type="button" className="btn-secondary" onClick={handleShareProfile}>
                                <Share2 size={15} /> Share
                            </button>
                            <Link to="/archived" className="btn-secondary" aria-label="Archived posts">
                                <Archive size={15} />
                            </Link>
                        </div>
                    </div>

                    <div className="profile-stats-row">
                        <span>
                            <strong>{myPosts.length}</strong> posts
                        </span>
                        <Link to="/followers">
                            <strong>{formatCount(currentUser.followersCount)}</strong> followers
                        </Link>
                        <Link to="/following">
                            <strong>{formatCount(currentUser.followingCount)}</strong> following
                        </Link>
                    </div>

                    <div className="profile-bio-block">
                        <strong>{currentUser.fullName}</strong>
                        <p>{currentUser.bio}</p>
                        {currentUser.website && (
                            <a href={currentUser.website} target="_blank" rel="noreferrer" className="profile-website">
                                {currentUser.website}
                            </a>
                        )}
                    </div>
                </div>
            </header>

            {/* Story Highlights */}
            <section className="profile-highlights" aria-label="Story Highlights">
                {["Travel", "Workspace", "Builds", "Coffee"].map((hl) => (
                    <Link key={hl} to="/stories" className="highlight-item">
                        <div className="highlight-circle">{hl[0]}</div>
                        <span>{hl}</span>
                    </Link>
                ))}
            </section>

            {/* Profile Content Tabs */}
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
                <button
                    type="button"
                    className={`profile-tab-btn ${tab === "saved" ? "active" : ""}`}
                    onClick={() => setTab("saved")}
                >
                    <Bookmark size={16} /> Saved
                </button>
                <button
                    type="button"
                    className={`profile-tab-btn ${tab === "tagged" ? "active" : ""}`}
                    onClick={() => setTab("tagged")}
                >
                    <Tag size={16} /> Tagged
                </button>
            </div>

            {/* Tab Grid */}
            {tab === "videos" ? (
                myVideos.length === 0 ? (
                    <div className="card-surface empty-state">No short videos yet.</div>
                ) : (
                    <div className="profile-posts-grid">
                        {myVideos.map((v) => (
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
                )
            ) : (
                (() => {
                    const list = tab === "posts" ? myPosts : tab === "saved" ? mySaved : taggedPosts;
                    return list.length === 0 ? (
                        <div className="card-surface empty-state">
                            <p>Nothing to show in {tab} yet.</p>
                        </div>
                    ) : (
                        <div className="profile-posts-grid">
                            {list.map((p) => (
                                <Link key={p.id} to={`/post/${p.id}`} className="profile-post-tile">
                                    <img src={p.images[0]} alt={p.caption} />
                                </Link>
                            ))}
                        </div>
                    );
                })()
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Profile;
