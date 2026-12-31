// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router params kosam
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import {
    X,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play,
    Trash2,
    Eye,
    Send
} from "lucide-react";

// 1.3 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { useMessages } from "../../context/MessageContext";
import { isStoryExpired, formatTimeAgo } from "../../utils/formatDate";
import Modal from "../../components/Modal/Modal";

// 1.4 Styling kosam
import "./StoriesViewer.css";


// ==========================================
// 2. STORIES VIEWER PAGE
// ==========================================

// 2.1 Full-screen story player with progress bar, pause/resume, reactions, and reply
function StoriesViewer() {
    // 2.1.1 Route param and contexts
    const { userId } = useParams();
    const navigate = useNavigate();
    const { users, currentUser } = useAuth();
    const { stories, markStoryViewed, deleteStory, showToast } = usePosts();
    const { createConversation, sendMessage } = useMessages();

    // 2.1.2 Active non-expired stories for selected user (or all active stories)
    const userStories = useMemo(() => {
        const valid = stories.filter((s) => !isStoryExpired(s.createdAt));
        const filtered = userId ? valid.filter((s) => s.userId === userId) : valid;
        return filtered.length > 0 ? filtered : valid;
    }, [stories, userId]);

    // 2.1.3 Playback state
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [progress, setProgress] = useState(0);
    const [replyText, setReplyText] = useState("");
    const [showViewers, setShowViewers] = useState(false);

    const activeStory = userStories[index] || null;
    const author = users.find((u) => u.id === activeStory?.userId);

    // 2.1.4 Mark story viewed on change
    useEffect(() => {
        if (activeStory && currentUser) {
            markStoryViewed(activeStory.id, currentUser.id);
        }
    }, [activeStory, currentUser, markStoryViewed]);

    // 2.1.5 Auto progression timer with cleanup
    useEffect(() => {
        if (!activeStory || paused) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    if (index < userStories.length - 1) {
                        setIndex((i) => i + 1);
                        return 0;
                    }
                    navigate("/");
                    return 100;
                }
                return prev + 2;
            });
        }, 100);

        return () => window.clearInterval(timer);
    }, [activeStory, paused, index, userStories.length, navigate]);

    // 2.1.6 Navigation handlers
    function handlePrev() {
        setProgress(0);
        setIndex((i) => Math.max(0, i - 1));
    }

    function handleNext() {
        setProgress(0);
        if (index < userStories.length - 1) {
            setIndex((i) => i + 1);
        } else {
            navigate("/");
        }
    }

    // 2.1.7 Quick reaction handler
    function handleReaction(emoji) {
        showToast(`Reacted ${emoji} to story`, "success");
    }

    // 2.1.8 Reply into local DM conversation
    function handleReplySubmit(e) {
        e.preventDefault();
        if (!replyText.trim() || !author) {
            return;
        }
        const conv = createConversation({
            participantIds: [currentUser.id, author.id],
            isGroup: false
        });
        sendMessage(conv.id, {
            senderId: currentUser.id,
            text: `Replied to story: ${replyText}`
        });
        setReplyText("");
        showToast("Reply sent to messages!", "success");
    }

    // 2.1.9 Empty state fallback
    if (!activeStory) {
        return (
            <div className="stories-empty">
                <p>No active stories available right now.</p>
                <button type="button" className="btn-primary" onClick={() => navigate("/")}>
                    Back to Feed
                </button>
            </div>
        );
    }

    // 2.1.10 Story Viewer JSX
    return (
        <div className="story-viewer-backdrop">
            <div className="story-viewer-frame">
                {/* Progress Bars */}
                <div className="story-progress-row">
                    {userStories.map((st, idx) => (
                        <div key={st.id} className="story-progress-track">
                            <div
                                className="story-progress-fill"
                                style={{
                                    width:
                                        idx < index ? "100%" : idx === index ? `${progress}%` : "0%"
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Top Author Header */}
                <header className="story-viewer-header">
                    <div className="story-viewer-user">
                        <img src={author?.avatar} alt={author?.username} />
                        <span>{author?.username}</span>
                        <span className="story-time">{formatTimeAgo(activeStory.createdAt)}</span>
                    </div>

                    <div className="story-viewer-controls">
                        <button
                            type="button"
                            onClick={() => setPaused((p) => !p)}
                            aria-label={paused ? "Resume story" : "Pause story"}
                        >
                            {paused ? <Play size={18} /> : <Pause size={18} />}
                        </button>
                        {activeStory.userId === currentUser?.id && (
                            <button
                                type="button"
                                onClick={() => {
                                    deleteStory(activeStory.id);
                                    navigate("/");
                                }}
                                aria-label="Delete story"
                            >
                                <Trash2 size={18} />
                            </button>
                        )}
                        <button type="button" onClick={() => navigate("/")} aria-label="Close story">
                            <X size={20} />
                        </button>
                    </div>
                </header>

                {/* Story Media or Text Canvas */}
                <div
                    className="story-content-area"
                    style={{
                        backgroundColor: activeStory.type === "text" ? activeStory.bgColor : "#000000"
                    }}
                >
                    {activeStory.type === "text" ? (
                        <p className="story-text-slide">{activeStory.text}</p>
                    ) : activeStory.type === "video" ? (
                        <video src={activeStory.media} autoPlay loop muted playsInline className="story-media-el" />
                    ) : (
                        <img
                            src={activeStory.media}
                            alt="Story"
                            className="story-media-el"
                            onError={(e) => {
                                if (activeStory.fallbackMedia) {
                                    e.currentTarget.src = activeStory.fallbackMedia;
                                }
                            }}
                        />
                    )}

                    <button
                        type="button"
                        className="story-nav-btn prev"
                        onClick={handlePrev}
                        aria-label="Previous story"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        type="button"
                        className="story-nav-btn next"
                        onClick={handleNext}
                        aria-label="Next story"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>

                {/* Bottom Reactions, Reply & Viewers */}
                <footer className="story-viewer-footer">
                    <div className="story-reactions">
                        {["🔥", "❤️", "👏", "😍"].map((emoji) => (
                            <button key={emoji} type="button" onClick={() => handleReaction(emoji)}>
                                {emoji}
                            </button>
                        ))}
                        <button
                            type="button"
                            className="story-viewers-btn"
                            onClick={() => setShowViewers(true)}
                            aria-label="View story viewers"
                        >
                            <Eye size={16} /> {activeStory.viewers?.length || 0}
                        </button>
                    </div>

                    <form onSubmit={handleReplySubmit} className="story-reply-form">
                        <input
                            type="text"
                            placeholder={`Reply to ${author?.username}...`}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            aria-label="Reply to story"
                        />
                        <button type="submit" aria-label="Send reply">
                            <Send size={18} />
                        </button>
                    </form>
                </footer>
            </div>

            <Modal isOpen={showViewers} title="Story Viewers (Demo)" onClose={() => setShowViewers(false)}>
                <div className="story-viewers-list">
                    {(activeStory.viewers || []).map((vid) => {
                        const viewer = users.find((u) => u.id === vid);
                        return viewer ? (
                            <div key={vid} className="story-viewer-row">
                                <img src={viewer.avatar} alt={viewer.username} />
                                <span>@{viewer.username}</span>
                            </div>
                        ) : null;
                    })}
                </div>
            </Modal>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default StoriesViewer;
