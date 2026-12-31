// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router navigation kosam
import { useState, useMemo, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { Plus } from "lucide-react";

// 1.3 Contexts, hooks, and components kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { isStoryExpired } from "../../utils/formatDate";
import PostCard from "../../components/PostCard/PostCard";
import StoryCard from "../../components/StoryCard/StoryCard";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import Loader from "../../components/Loader/Loader";

// 1.4 Home styling kosam
import "./Home.css";


// ==========================================
// 2. HOME FEED COMPONENT
// ==========================================

// 2.1 Stories strip, Following/Recommended feed, and desktop recommendations
function Home() {
    // 2.1.1 Contexts read chestundi
    const { users, currentUser, blockedIds, mutedIds, switchAccount } = useAuth();
    const { posts, stories, hiddenPostIds } = usePosts();
    const navigate = useNavigate();

    // 2.1.2 Feed tab and pagination state
    const [feedTab, setFeedTab] = useState("recommended");
    const [visibleCount, setVisibleCount] = useState(8);
    const [initialLoading, setInitialLoading] = useState(true);

    // 2.1.3 Brief initial skeleton simulation
    useEffect(() => {
        const timer = window.setTimeout(() => setInitialLoading(false), 220);
        return () => window.clearTimeout(timer);
    }, []);

    // 2.1.4 Active (non-expired) stories grouped by user
    const activeStories = useMemo(() => {
        return stories.filter(
            (s) => !isStoryExpired(s.createdAt) && !blockedIds.includes(s.userId)
        );
    }, [stories, blockedIds]);

    const storyUsers = useMemo(() => {
        const seen = new Set();
        const list = [];
        activeStories.forEach((s) => {
            if (!seen.has(s.userId)) {
                seen.add(s.userId);
                const user = users.find((u) => u.id === s.userId);
                if (user) {
                    const allViewed = activeStories
                        .filter((st) => st.userId === user.id)
                        .every((st) => st.viewedBy?.includes(currentUser?.id));
                    list.push({ user, isViewed: allViewed });
                }
            }
        });
        return list;
    }, [activeStories, users, currentUser]);

    // 2.1.5 Filtered feed posts
    const filteredPosts = useMemo(() => {
        return posts.filter((post) => {
            if (post.isArchived || hiddenPostIds.includes(post.id)) {
                return false;
            }
            if (blockedIds.includes(post.userId) || mutedIds.includes(post.userId)) {
                return false;
            }
            if (feedTab === "following") {
                return (
                    post.userId === currentUser?.id ||
                    currentUser?.following?.includes(post.userId)
                );
            }
            return true;
        });
    }, [posts, feedTab, currentUser, hiddenPostIds, blockedIds, mutedIds]);

    // 2.1.6 Infinite scroll handler
    const hasMore = visibleCount < filteredPosts.length;
    const handleLoadMore = useCallback(() => {
        setVisibleCount((prev) => Math.min(prev + 6, filteredPosts.length));
    }, [filteredPosts.length]);

    const sentinelRef = useInfiniteScroll(handleLoadMore, hasMore);

    // 2.1.7 Suggested accounts (not yet followed)
    const suggestions = useMemo(() => {
        return users
            .filter(
                (u) =>
                    u.id !== currentUser?.id &&
                    !currentUser?.following?.includes(u.id) &&
                    !blockedIds.includes(u.id)
            )
            .slice(0, 5);
    }, [users, currentUser, blockedIds]);

    // 2.1.8 Home UI render
    return (
        <div className="home-layout">
            {/* 2.1.8.1 Main Feed Column */}
            <div className="home-feed-col">
                {/* Stories Horizontal Strip */}
                <section className="stories-strip card-surface" aria-label="Stories">
                    <Link to="/create-story" className="add-story-btn">
                        <div className="add-story-circle">
                            <Plus size={22} />
                        </div>
                        <span>Add Story</span>
                    </Link>

                    {storyUsers.map(({ user, isViewed }) => (
                        <StoryCard
                            key={user.id}
                            user={user}
                            isViewed={isViewed}
                            onClick={() => navigate(`/stories/${user.id}`)}
                        />
                    ))}
                </section>

                {/* Feed Mode Tabs */}
                <div className="feed-tabs">
                    <button
                        type="button"
                        className={`feed-tab-btn ${feedTab === "recommended" ? "active" : ""}`}
                        onClick={() => {
                            setFeedTab("recommended");
                            setVisibleCount(8);
                        }}
                    >
                        For You
                    </button>
                    <button
                        type="button"
                        className={`feed-tab-btn ${feedTab === "following" ? "active" : ""}`}
                        onClick={() => {
                            setFeedTab("following");
                            setVisibleCount(8);
                        }}
                    >
                        Following
                    </button>
                </div>

                {/* Posts List or Skeleton / Empty State */}
                {initialLoading ? (
                    <>
                        <Loader variant="skeleton" />
                        <Loader variant="skeleton" />
                    </>
                ) : filteredPosts.length === 0 ? (
                    <div className="card-surface empty-state">
                        <h3>No posts in this feed yet</h3>
                        <p>Follow more creators or switch to For You to discover posts.</p>
                    </div>
                ) : (
                    <>
                        {filteredPosts.slice(0, visibleCount).map((post) => (
                            <PostCard key={post.id} post={post} />
                        ))}
                        {hasMore && (
                            <div ref={sentinelRef} className="feed-sentinel">
                                <Loader label="Loading more posts..." />
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* 2.1.8.2 Desktop Right Recommendations Column */}
            <aside className="home-right-col" aria-label="Account and Suggestions">
                {currentUser && (
                    <div className="card-surface right-account-card">
                        <ProfileCard user={currentUser} subtitle={currentUser.fullName} />
                        <div className="quick-switch-row">
                            <span className="quick-switch-label">Quick switch:</span>
                            {users.slice(0, 3).map((u) => (
                                <button
                                    key={u.id}
                                    type="button"
                                    className={`quick-switch-pill ${u.id === currentUser.id ? "active" : ""}`}
                                    onClick={() => switchAccount(u.id)}
                                >
                                    @{u.username.split(".")[0]}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="card-surface right-suggestions-card">
                    <div className="suggestions-header">
                        <h3>Suggested for you</h3>
                        <Link to="/explore">See All</Link>
                    </div>
                    {suggestions.map((u) => (
                        <ProfileCard key={u.id} user={u} subtitle={`${u.category} Creator`} />
                    ))}
                </div>
            </aside>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Home;
