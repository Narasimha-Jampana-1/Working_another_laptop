// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router link kosam
import { Link } from "react-router-dom";

// 1.2 Contexts and story expiry helper kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { isStoryExpired } from "../../utils/formatDate";

// 1.3 Styling kosam
import "./ArchivedPosts.css";


// ==========================================
// 2. ARCHIVED POSTS & STORIES PAGE
// ==========================================

// 2.1 Archived posts and expired stories chupistundi
function ArchivedPosts() {
    // 2.1.1 Contexts read chestundi
    const { currentUser } = useAuth();
    const { posts, stories, toggleArchivePost } = usePosts();

    const archivedPosts = posts.filter(
        (p) => p.userId === currentUser?.id && p.isArchived
    );
    const expiredStories = stories.filter((s) => isStoryExpired(s.createdAt));

    // 2.1.2 ArchivedPosts JSX
    return (
        <div className="page-container archived-page">
            <h1>Archive</h1>

            <section className="card-surface archive-section">
                <h2>Archived Posts ({archivedPosts.length})</h2>
                {archivedPosts.length === 0 ? (
                    <p className="empty-state">No archived posts yet.</p>
                ) : (
                    <div className="archive-grid">
                        {archivedPosts.map((post) => (
                            <div key={post.id} className="archive-tile">
                                <Link to={`/post/${post.id}`}>
                                    <img src={post.images[0]} alt={post.caption} />
                                </Link>
                                <button
                                    type="button"
                                    className="archive-restore-btn"
                                    onClick={() => toggleArchivePost(post.id)}
                                >
                                    Restore
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="card-surface archive-section">
                <h2>Expired Stories Archive ({expiredStories.length})</h2>
                {expiredStories.length === 0 ? (
                    <p className="empty-state">No expired stories in archive.</p>
                ) : (
                    <div className="archive-grid">
                        {expiredStories.map((st) => (
                            <div
                                key={st.id}
                                className="archive-story-tile"
                                style={{ backgroundColor: st.bgColor || "#18181b" }}
                            >
                                {st.type === "text" ? (
                                    <span>{st.text}</span>
                                ) : (
                                    <img src={st.media} alt="Archived story" />
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default ArchivedPosts;
