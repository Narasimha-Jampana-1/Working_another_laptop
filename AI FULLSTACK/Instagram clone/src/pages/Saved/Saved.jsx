// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router links kosam
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";

// 1.2 Contexts and SearchBar kosam
import { usePosts } from "../../context/PostContext";
import SearchBar from "../../components/SearchBar/SearchBar";

// 1.3 Styling kosam
import "./Saved.css";


// ==========================================
// 2. SAVED POSTS PAGE
// ==========================================

// 2.1 Bookmarked posts with search and quick link to Collections
function Saved() {
    // 2.1.1 Posts and saved IDs
    const { posts, savedPostIds, toggleSavePost } = usePosts();
    const [search, setSearch] = useState("");

    const savedPosts = useMemo(() => {
        const q = search.trim().toLowerCase();
        return posts
            .filter((p) => savedPostIds.includes(p.id))
            .filter((p) => !q || p.caption.toLowerCase().includes(q));
    }, [posts, savedPostIds, search]);

    // 2.1.2 Saved JSX
    return (
        <div className="page-container saved-page">
            <header className="saved-header">
                <h1>Saved Posts ({savedPostIds.length})</h1>
                <Link to="/collections" className="btn-primary">
                    Manage Collections
                </Link>
            </header>

            <SearchBar
                value={search}
                onChange={setSearch}
                onClear={() => setSearch("")}
                placeholder="Search saved posts..."
            />

            {savedPosts.length === 0 ? (
                <div className="card-surface empty-state">
                    <h3>No saved posts</h3>
                    <p>Bookmark posts from your feed to find them here anytime.</p>
                </div>
            ) : (
                <div className="saved-grid">
                    {savedPosts.map((post) => (
                        <div key={post.id} className="saved-tile">
                            <Link to={`/post/${post.id}`}>
                                <img src={post.images[0]} alt={post.caption} />
                            </Link>
                            <button
                                type="button"
                                className="saved-remove-btn"
                                onClick={() => toggleSavePost(post.id)}
                            >
                                Unsave
                            </button>
                        </div>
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
export default Saved;
