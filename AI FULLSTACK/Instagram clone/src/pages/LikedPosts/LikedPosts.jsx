// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router link kosam
import { Link } from "react-router-dom";

// 1.2 Contexts kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";

// 1.3 Styling kosam
import "./LikedPosts.css";


// ==========================================
// 2. LIKED POSTS PAGE
// ==========================================

// 2.1 Current user like chesina posts grid chupistundi
function LikedPosts() {
    // 2.1.1 Contexts read chestundi
    const { currentUser } = useAuth();
    const { posts } = usePosts();

    const likedList = posts.filter((p) => p.likes?.includes(currentUser?.id));

    // 2.1.2 LikedPosts JSX
    return (
        <div className="page-container liked-page">
            <h1>Liked Posts ({likedList.length})</h1>

            {likedList.length === 0 ? (
                <div className="card-surface empty-state">
                    <p>Posts you like will appear here.</p>
                </div>
            ) : (
                <div className="liked-grid">
                    {likedList.map((post) => (
                        <Link key={post.id} to={`/post/${post.id}`} className="liked-tile">
                            <img src={post.images[0]} alt={post.caption} />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default LikedPosts;
