// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks kosam
import { createContext, useContext, useReducer, useState, useCallback, useEffect } from "react";

// 1.2 Initial JSON datasets kosam
import initialPosts from "../dataset/posts.json";
import initialComments from "../dataset/comments.json";
import initialStories from "../dataset/stories.json";
import initialVideos from "../dataset/videos.json";
import initialNotifications from "../dataset/notifications.json";

// 1.3 Storage and utility helpers kosam
import { loadFromStorage, saveToStorage } from "../services/storageService";
import { generateId } from "../utils/helpers";


// ==========================================
// 2. POSTS REDUCER
// ==========================================

// 2.1 Post actions anni clean reducer lo handle chestundi
function postsReducer(state, action) {
    switch (action.type) {
        // 2.1.1 New post top lo add chestundi
        case "ADD_POST":
            return [action.payload, ...state];

        // 2.1.2 Post caption or settings edit chestundi
        case "UPDATE_POST":
            return state.map((post) =>
                post.id === action.payload.id ? { ...post, ...action.payload.updates } : post
            );

        // 2.1.3 Post delete chestundi
        case "DELETE_POST":
            return state.filter((post) => post.id !== action.payload);

        // 2.1.4 Like toggle chestundi
        case "TOGGLE_LIKE": {
            const { postId, userId } = action.payload;
            return state.map((post) => {
                if (post.id !== postId) {
                    return post;
                }
                const hasLiked = post.likes.includes(userId);
                return {
                    ...post,
                    likes: hasLiked
                        ? post.likes.filter((id) => id !== userId)
                        : [...post.likes, userId],
                    likesCount: Math.max(0, post.likesCount + (hasLiked ? -1 : 1))
                };
            });
        }

        // 2.1.5 Archive toggle chestundi
        case "TOGGLE_ARCHIVE":
            return state.map((post) =>
                post.id === action.payload ? { ...post, isArchived: !post.isArchived } : post
            );

        default:
            return state;
    }
}


// ==========================================
// 3. POST CONTEXT CREATION
// ==========================================

// 3.1 Context object
const PostContext = createContext(null);


// ==========================================
// 4. POST PROVIDER COMPONENT
// ==========================================

// 4.1 Posts, comments, stories, videos, saved collections, and notifications manage chestundi
export function PostProvider({ children }) {
    // 4.1.1 Reducer for posts state
    const [posts, dispatch] = useReducer(postsReducer, null, () =>
        loadFromStorage("snr_posts", initialPosts)
    );

    // 4.1.1.1 Posts state change ayinappudalla LocalStorage lo sync chestundi
    useEffect(() => {
        saveToStorage("snr_posts", posts);
    }, [posts]);

    // 4.1.2 Comments state
    const [comments, setComments] = useState(() =>
        loadFromStorage("snr_comments", initialComments)
    );

    // 4.1.3 Stories state
    const [stories, setStories] = useState(() =>
        loadFromStorage("snr_stories", initialStories)
    );

    // 4.1.4 Short videos state
    const [videos, setVideos] = useState(() =>
        loadFromStorage("snr_videos", initialVideos)
    );

    // 4.1.5 Saved post IDs & Collections
    const [savedPostIds, setSavedPostIds] = useState(() =>
        loadFromStorage("snr_saved_posts", ["p1", "p4", "p7"])
    );
    const [collections, setCollections] = useState(() =>
        loadFromStorage("snr_collections", [
            { id: "col_1", name: "Design Inspiration", postIds: ["p1", "p4"] },
            { id: "col_2", name: "Travel Bucket List", postIds: ["p7"] }
        ])
    );

    // 4.1.6 Hidden post IDs
    const [hiddenPostIds, setHiddenPostIds] = useState(() =>
        loadFromStorage("snr_hidden_posts", [])
    );

    // 4.1.7 Notifications state
    const [notifications, setNotifications] = useState(() =>
        loadFromStorage("snr_notifications", initialNotifications)
    );

    // 4.1.8 Recent search history
    const [recentSearches, setRecentSearches] = useState(() =>
        loadFromStorage("snr_recent_searches", ["aarav.dev", "#technology", "Hyderabad"])
    );

    // 4.1.9 Toast message state
    const [toast, setToast] = useState(null);


    // ==========================================
    // 5. TOAST HELPER
    // ==========================================

    // 5.1 Temporary toast notification chupistundi
    const showToast = useCallback((message, type = "info") => {
        setToast({ id: Date.now(), message, type });
        window.setTimeout(() => {
            setToast(null);
        }, 2800);
    }, []);


    // ==========================================
    // 6. POST & COMMENT ACTIONS
    // ==========================================

    // 6.1 Posts action dispatch helper
    function dispatchAndPersist(action) {
        dispatch(action);
    }

    // 6.2 New post publish
    function addPost(newPost) {
        const postObj = {
            id: generateId("p"),
            likes: [],
            likesCount: 0,
            isArchived: false,
            createdAt: new Date().toISOString(),
            ...newPost
        };
        dispatchAndPersist({ type: "ADD_POST", payload: postObj });
        showToast("Post published!", "success");
        return postObj;
    }

    // 6.3 Post update
    function updatePost(id, updates) {
        dispatchAndPersist({ type: "UPDATE_POST", payload: { id, updates } });
        showToast("Post updated.", "success");
    }

    // 6.4 Post delete
    function deletePost(id) {
        dispatchAndPersist({ type: "DELETE_POST", payload: id });
        showToast("Post deleted.", "info");
    }

    // 6.5 Toggle like on post
    function toggleLikePost(postId, userId) {
        dispatchAndPersist({ type: "TOGGLE_LIKE", payload: { postId, userId } });
    }

    // 6.6 Toggle archive on post
    function toggleArchivePost(postId) {
        dispatchAndPersist({ type: "TOGGLE_ARCHIVE", payload: postId });
        showToast("Archive updated.", "info");
    }

    // 6.7 Hide post from feed
    function hidePost(postId) {
        setHiddenPostIds((prev) => {
            const next = [...new Set([...prev, postId])];
            saveToStorage("snr_hidden_posts", next);
            return next;
        });
        showToast("Post hidden from your feed.", "info");
    }

    // 6.8 Add comment or reply
    function addComment({ postId, userId, text, parentId = null }) {
        const newComment = {
            id: generateId("c"),
            postId,
            userId,
            text: text.trim(),
            likes: [],
            parentId,
            createdAt: new Date().toISOString()
        };
        setComments((prev) => {
            const next = [newComment, ...prev];
            saveToStorage("snr_comments", next);
            return next;
        });
        return newComment;
    }

    // 6.9 Delete own comment
    function deleteComment(commentId) {
        setComments((prev) => {
            const next = prev.filter((c) => c.id !== commentId && c.parentId !== commentId);
            saveToStorage("snr_comments", next);
            return next;
        });
    }

    // 6.10 Like/unlike comment
    function toggleLikeComment(commentId, userId) {
        setComments((prev) => {
            const next = prev.map((c) => {
                if (c.id !== commentId) {
                    return c;
                }
                const liked = c.likes.includes(userId);
                return {
                    ...c,
                    likes: liked ? c.likes.filter((id) => id !== userId) : [...c.likes, userId]
                };
            });
            saveToStorage("snr_comments", next);
            return next;
        });
    }


    // ==========================================
    // 7. SAVED POSTS & COLLECTIONS ACTIONS
    // ==========================================

    // 7.1 Save or unsave post
    function toggleSavePost(postId) {
        setSavedPostIds((prev) => {
            const exists = prev.includes(postId);
            const next = exists ? prev.filter((id) => id !== postId) : [postId, ...prev];
            saveToStorage("snr_saved_posts", next);
            showToast(exists ? "Removed from saved" : "Saved to bookmarks", "success");
            return next;
        });
    }

    // 7.2 Create new collection
    function createCollection(name) {
        const col = { id: generateId("col"), name: name.trim(), postIds: [] };
        setCollections((prev) => {
            const next = [...prev, col];
            saveToStorage("snr_collections", next);
            return next;
        });
        showToast(`Collection "${col.name}" created.`, "success");
        return col;
    }

    // 7.3 Rename collection
    function renameCollection(colId, newName) {
        setCollections((prev) => {
            const next = prev.map((c) => (c.id === colId ? { ...c, name: newName.trim() } : c));
            saveToStorage("snr_collections", next);
            return next;
        });
    }

    // 7.4 Delete collection
    function deleteCollection(colId) {
        setCollections((prev) => {
            const next = prev.filter((c) => c.id !== colId);
            saveToStorage("snr_collections", next);
            return next;
        });
        showToast("Collection deleted.", "info");
    }

    // 7.5 Add or remove post inside a collection
    function togglePostInCollection(colId, postId) {
        setCollections((prev) => {
            const next = prev.map((c) => {
                if (c.id !== colId) {
                    return c;
                }
                const exists = c.postIds.includes(postId);
                return {
                    ...c,
                    postIds: exists
                        ? c.postIds.filter((id) => id !== postId)
                        : [...c.postIds, postId]
                };
            });
            saveToStorage("snr_collections", next);
            return next;
        });
    }


    // ==========================================
    // 8. STORIES, VIDEOS, SEARCH & NOTIFICATIONS
    // ==========================================

    // 8.1 Publish story
    function addStory(storyData) {
        const story = {
            id: generateId("s"),
            viewedBy: [],
            viewers: [],
            reactions: [],
            createdAt: new Date().toISOString(),
            ...storyData
        };
        setStories((prev) => {
            const next = [story, ...prev];
            saveToStorage("snr_stories", next);
            return next;
        });
        showToast("Story published!", "success");
    }

    // 8.2 Mark story as viewed
    function markStoryViewed(storyId, userId) {
        setStories((prev) => {
            const next = prev.map((s) => {
                if (s.id !== storyId || s.viewedBy.includes(userId)) {
                    return s;
                }
                return { ...s, viewedBy: [...s.viewedBy, userId] };
            });
            saveToStorage("snr_stories", next);
            return next;
        });
    }

    // 8.3 Delete story
    function deleteStory(storyId) {
        setStories((prev) => {
            const next = prev.filter((s) => s.id !== storyId);
            saveToStorage("snr_stories", next);
            return next;
        });
        showToast("Story deleted.", "info");
    }

    // 8.4 Toggle like on short video
    function toggleLikeVideo(videoId, userId) {
        setVideos((prev) => {
            const next = prev.map((v) => {
                if (v.id !== videoId) {
                    return v;
                }
                const liked = v.likes.includes(userId);
                return {
                    ...v,
                    likes: liked ? v.likes.filter((id) => id !== userId) : [...v.likes, userId],
                    likesCount: Math.max(0, v.likesCount + (liked ? -1 : 1))
                };
            });
            saveToStorage("snr_videos", next);
            return next;
        });
    }

    // 8.4.1 Add comment on short video
    function addVideoComment(videoId, text, username = "demo.user") {
        setVideos((prev) => {
            const next = prev.map((v) => {
                if (v.id !== videoId) {
                    return v;
                }
                const existing = v.comments || [];
                return {
                    ...v,
                    commentsCount: (v.commentsCount || 0) + 1,
                    comments: [
                        { id: generateId("vc"), username, text: text.trim() },
                        ...existing
                    ]
                };
            });
            saveToStorage("snr_videos", next);
            return next;
        });
    }

    // 8.5 Notifications actions
    function markNotificationRead(id) {
        setNotifications((prev) => {
            const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
            saveToStorage("snr_notifications", next);
            return next;
        });
    }

    function markAllNotificationsRead() {
        setNotifications((prev) => {
            const next = prev.map((n) => ({ ...n, read: true }));
            saveToStorage("snr_notifications", next);
            return next;
        });
    }

    function deleteNotification(id) {
        setNotifications((prev) => {
            const next = prev.filter((n) => n.id !== id);
            saveToStorage("snr_notifications", next);
            return next;
        });
    }

    // 8.6 Search history helpers
    function addRecentSearch(term) {
        const clean = term.trim();
        if (!clean) {
            return;
        }
        setRecentSearches((prev) => {
            const next = [clean, ...prev.filter((t) => t !== clean)].slice(0, 10);
            saveToStorage("snr_recent_searches", next);
            return next;
        });
    }

    function clearRecentSearches() {
        setRecentSearches([]);
        saveToStorage("snr_recent_searches", []);
    }


    // ==========================================
    // 9. PROVIDER RETURN
    // ==========================================

    return (
        <PostContext.Provider
            value={{
                posts,
                comments,
                stories,
                videos,
                savedPostIds,
                collections,
                hiddenPostIds,
                notifications,
                recentSearches,
                toast,
                showToast,
                addPost,
                updatePost,
                deletePost,
                toggleLikePost,
                toggleArchivePost,
                hidePost,
                addComment,
                deleteComment,
                toggleLikeComment,
                toggleSavePost,
                createCollection,
                renameCollection,
                deleteCollection,
                togglePostInCollection,
                addStory,
                markStoryViewed,
                deleteStory,
                toggleLikeVideo,
                addVideoComment,
                markNotificationRead,
                markAllNotificationsRead,
                deleteNotification,
                addRecentSearch,
                clearRecentSearches
            }}
        >
            {children}
        </PostContext.Provider>
    );
}


// ==========================================
// 10. CUSTOM HOOK EXPORT
// ==========================================

// 10.1 Post context access cheyadaniki
export function usePosts() {
    const context = useContext(PostContext);
    if (!context) {
        throw new Error("usePosts must be used inside PostProvider");
    }
    return context;
}
