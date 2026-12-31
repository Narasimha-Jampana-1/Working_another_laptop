// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router links kosam
import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";

// 1.2 Contexts, hooks, and components kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { useDebounce } from "../../hooks/useDebounce";
import SearchBar from "../../components/SearchBar/SearchBar";
import ProfileCard from "../../components/ProfileCard/ProfileCard";

// 1.3 Styling kosam
import "./Search.css";


// ==========================================
// 2. SEARCH PAGE COMPONENT
// ==========================================

// 2.1 Debounced search across users, hashtags, and captions with history
function Search() {
    // 2.1.1 Contexts and state
    const { users, blockedIds } = useAuth();
    const { posts, recentSearches, addRecentSearch, clearRecentSearches } = usePosts();

    const [query, setQuery] = useState("");
    const [tab, setTab] = useState("all");
    const debouncedQuery = useDebounce(query, 260);

    // 2.1.2 Save non-empty debounced query to recent history
    useEffect(() => {
        if (debouncedQuery.trim().length >= 2) {
            addRecentSearch(debouncedQuery);
        }
    }, [debouncedQuery, addRecentSearch]);

    // 2.1.3 Search results computation
    const cleanQ = debouncedQuery.trim().toLowerCase();

    const matchedUsers = useMemo(() => {
        if (!cleanQ) {
            return [];
        }
        return users.filter(
            (u) =>
                !blockedIds.includes(u.id) &&
                (u.username.toLowerCase().includes(cleanQ) ||
                    u.fullName.toLowerCase().includes(cleanQ))
        );
    }, [users, cleanQ, blockedIds]);

    const matchedPosts = useMemo(() => {
        if (!cleanQ) {
            return [];
        }
        return posts.filter(
            (p) =>
                !p.isArchived &&
                (p.caption.toLowerCase().includes(cleanQ) ||
                    p.location?.toLowerCase().includes(cleanQ) ||
                    p.hashtags?.some((h) => h.toLowerCase().includes(cleanQ)))
        );
    }, [posts, cleanQ]);

    // 2.1.4 Search UI render
    return (
        <div className="page-container search-page">
            <h1>Search</h1>

            <SearchBar
                value={query}
                onChange={setQuery}
                onClear={() => setQuery("")}
                placeholder="Search usernames, names, #hashtags, or captions..."
            />

            {!cleanQ ? (
                <div className="search-idle-grid">
                    {/* Recent Searches */}
                    <section className="card-surface search-section">
                        <div className="search-section-header">
                            <h2>Recent Searches</h2>
                            {recentSearches.length > 0 && (
                                <button
                                    type="button"
                                    className="clear-history-btn"
                                    onClick={clearRecentSearches}
                                >
                                    Clear all
                                </button>
                            )}
                        </div>
                        {recentSearches.length === 0 ? (
                            <p className="search-muted">No recent searches yet.</p>
                        ) : (
                            <div className="recent-chips">
                                {recentSearches.map((term) => (
                                    <button
                                        key={term}
                                        type="button"
                                        className="recent-chip"
                                        onClick={() => setQuery(term)}
                                    >
                                        {term}
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Suggested Accounts */}
                    <section className="card-surface search-section">
                        <h2>Suggested Accounts</h2>
                        {users.slice(1, 7).map((u) => (
                            <ProfileCard key={u.id} user={u} subtitle={u.category} />
                        ))}
                    </section>
                </div>
            ) : (
                <div className="search-results">
                    <div className="search-tabs">
                        {["all", "accounts", "posts"].map((t) => (
                            <button
                                key={t}
                                type="button"
                                className={`feed-tab-btn ${tab === t ? "active" : ""}`}
                                onClick={() => setTab(t)}
                            >
                                {t === "all"
                                    ? `All (${matchedUsers.length + matchedPosts.length})`
                                    : t === "accounts"
                                    ? `Accounts (${matchedUsers.length})`
                                    : `Posts (${matchedPosts.length})`}
                            </button>
                        ))}
                    </div>

                    {matchedUsers.length === 0 && matchedPosts.length === 0 ? (
                        <div className="card-surface empty-state">
                            <h3>No results for "{debouncedQuery}"</h3>
                            <p>Try searching another username, city, or #hashtag.</p>
                        </div>
                    ) : (
                        <>
                            {(tab === "all" || tab === "accounts") && matchedUsers.length > 0 && (
                                <section className="card-surface search-section">
                                    <h2>Accounts</h2>
                                    {matchedUsers.slice(0, 12).map((u) => (
                                        <ProfileCard key={u.id} user={u} />
                                    ))}
                                </section>
                            )}

                            {(tab === "all" || tab === "posts") && matchedPosts.length > 0 && (
                                <section className="card-surface search-section">
                                    <h2>Posts</h2>
                                    <div className="search-posts-grid">
                                        {matchedPosts.slice(0, 18).map((post) => (
                                            <Link key={post.id} to={`/post/${post.id}`} className="search-post-tile">
                                                <img src={post.images[0]} alt={post.caption} />
                                            </Link>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Search;
