// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router links kosam
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";

// 1.2 Icons kosam
import { Heart, MessageCircle, Layers } from "lucide-react";

// 1.3 Post context and helpers kosam
import { usePosts } from "../../context/PostContext";
import { formatCount } from "../../utils/helpers";

// 1.4 Explore styling kosam
import "./Explore.css";


// ==========================================
// 2. EXPLORE PAGE COMPONENT
// ==========================================

// 2.1 Category filters and responsive mixed-size gallery grid
function Explore() {
    // 2.1.1 Posts and comments data
    const { posts, comments, hiddenPostIds } = usePosts();
    const [selectedCat, setSelectedCat] = useState("All");
    const [limit, setLimit] = useState(24);

    // 2.1.2 Categories list
    const CATEGORIES = [
        "All",
        "Technology",
        "Programming",
        "Nature",
        "Travel",
        "Food",
        "Photography",
        "Education",
        "Sports",
        "Fashion",
        "Lifestyle"
    ];

    // 2.1.3 Filtered posts
    const filteredPosts = useMemo(() => {
        return posts.filter((p) => {
            if (p.isArchived || hiddenPostIds.includes(p.id)) {
                return false;
            }
            if (selectedCat !== "All" && p.category !== selectedCat) {
                return false;
            }
            return true;
        });
    }, [posts, selectedCat, hiddenPostIds]);

    // 2.1.4 Explore UI render
    return (
        <div className="page-container explore-page">
            <header className="explore-header">
                <h1>Explore</h1>
                <div className="explore-cats">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            className={`explore-cat-pill ${selectedCat === cat ? "active" : ""}`}
                            onClick={() => {
                                setSelectedCat(cat);
                                setLimit(24);
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </header>

            <div className="explore-grid">
                {filteredPosts.slice(0, limit).map((post, idx) => {
                    const commentCount = comments.filter((c) => c.postId === post.id).length;
                    const isFeatured = idx % 7 === 0;
                    return (
                        <Link
                            key={post.id}
                            to={`/post/${post.id}`}
                            className={`explore-tile ${isFeatured ? "featured" : ""}`}
                        >
                            <img src={post.images[0]} alt={post.caption} loading="lazy" />
                            {post.images.length > 1 && (
                                <span className="explore-multi-badge" aria-label="Multiple images">
                                    <Layers size={15} />
                                </span>
                            )}
                            <div className="explore-hover-overlay">
                                <span>
                                    <Heart size={16} fill="#fff" /> {formatCount(post.likesCount)}
                                </span>
                                <span>
                                    <MessageCircle size={16} fill="#fff" /> {commentCount}
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {limit < filteredPosts.length && (
                <div className="explore-load-more">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setLimit((prev) => prev + 18)}
                    >
                        Load More Content
                    </button>
                </div>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Explore;
