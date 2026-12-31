// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { Link } from "react-router-dom";

// 1.2 Lucide icons kosam
import {
    Heart,
    MessageCircle,
    Send,
    Bookmark,
    MoreHorizontal,
    ChevronLeft,
    ChevronRight,
    BadgeCheck
} from "lucide-react";

// 1.3 Contexts and utilities kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { useMessages } from "../../context/MessageContext";
import { formatTimeAgo } from "../../utils/formatDate";
import { formatCount, getFallbackImage } from "../../utils/helpers";
import Modal from "../Modal/Modal";

// 1.4 PostCard styling kosam
import "./PostCard.css";


// ==========================================
// 2. POST CARD COMPONENT
// ==========================================

// 2.1 Feed post card with carousel, double-tap heart, comments, share & options
function PostCard({ post }) {
    // 2.1.1 Contexts read chestundi
    const { users, currentUser } = useAuth();
    const {
        comments,
        savedPostIds,
        toggleLikePost,
        toggleSavePost,
        addComment,
        hidePost,
        deletePost,
        updatePost,
        toggleArchivePost,
        showToast
    } = usePosts();
    const { conversations, sendMessage } = useMessages();

    // 2.1.2 Local UI state
    const [slideIdx, setSlideIdx] = useState(0);
    const [showHeartAnim, setShowHeartAnim] = useState(false);
    const [commentInput, setCommentInput] = useState("");
    const [showOptions, setShowOptions] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editCaption, setEditCaption] = useState(post.caption || "");
    const [reportReason, setReportReason] = useState("Spam or misleading");

    // 2.1.3 Derived post data
    const author = users.find((u) => u.id === post.userId) || users[0];
    const isLiked = post.likes?.includes(currentUser?.id);
    const isSaved = savedPostIds.includes(post.id);
    const isOwnPost = post.userId === currentUser?.id;
    const postComments = comments.filter((c) => c.postId === post.id);
    const images = post.images?.length ? post.images : [getFallbackImage("SNR Post")];

    // 2.1.4 Double-click media to like with heart animation
    function handleDoubleClick() {
        if (!isLiked) {
            toggleLikePost(post.id, currentUser?.id);
        }
        setShowHeartAnim(true);
        window.setTimeout(() => setShowHeartAnim(false), 700);
    }

    // 2.1.5 Add comment submit handler
    function handleCommentSubmit(e) {
        e.preventDefault();
        if (!commentInput.trim()) {
            return;
        }
        addComment({
            postId: post.id,
            userId: currentUser?.id,
            text: commentInput
        });
        setCommentInput("");
    }

    // 2.1.6 Copy post link helper
    function handleCopyLink() {
        const url = `${window.location.origin}/post/${post.id}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).catch(() => {});
        }
        showToast("Post link copied!", "success");
        setShowOptions(false);
    }

    // 2.1.7 Share post into a local DM conversation
    function handleShareToConversation(convId) {
        sendMessage(convId, {
            senderId: currentUser?.id,
            text: `Shared a post by @${author.username}`,
            sharedPostId: post.id
        });
        showToast("Shared to conversation!", "success");
        setShowShareModal(false);
    }

    // 2.1.8 Edit own post submit
    function handleEditSave(e) {
        e.preventDefault();
        updatePost(post.id, { caption: editCaption });
        setShowEditModal(false);
    }

    // 2.1.9 Report form submit
    function handleReportSubmit(e) {
        e.preventDefault();
        showToast("Report submitted (demo).", "info");
        setShowReportModal(false);
    }

    // 2.1.10 Main PostCard JSX
    return (
        <article className="post-card">
            {/* 2.1.10.1 Post Header */}
            <header className="post-card-header">
                <Link
                    to={isOwnPost ? "/profile" : `/user/${author.username}`}
                    className="post-author-link"
                >
                    <img
                        src={author.avatar}
                        alt={author.username}
                        className="post-author-avatar"
                        onError={(e) => {
                            e.currentTarget.src = getFallbackImage("U");
                        }}
                    />
                    <div className="post-author-meta">
                        <div className="post-username-row">
                            <span className="post-username">{author.username}</span>
                            {author.verified && (
                                <span className="verified-badge" title="Demo verified">
                                    <BadgeCheck size={14} />
                                </span>
                            )}
                            <span className="post-time">· {formatTimeAgo(post.createdAt)}</span>
                        </div>
                        {post.location && <span className="post-location">{post.location}</span>}
                    </div>
                </Link>

                <button
                    type="button"
                    className="post-more-btn"
                    aria-label="Post options"
                    onClick={() => setShowOptions(true)}
                >
                    <MoreHorizontal size={20} />
                </button>
            </header>

            {/* 2.1.10.2 Post Media / Carousel */}
            <div className="post-media-wrap" onDoubleClick={handleDoubleClick}>
                <img
                    src={images[slideIdx]}
                    alt={post.caption || "Social post"}
                    className="post-media-img"
                    style={{ filter: post.filterCss || "none" }}
                    onError={(e) => {
                        e.currentTarget.src = post.fallbackImage || getFallbackImage("Media unavailable");
                    }}
                />

                {showHeartAnim && (
                    <div className="post-heart-overlay" aria-hidden="true">
                        <Heart size={72} fill="#ffffff" color="#ffffff" />
                    </div>
                )}

                {images.length > 1 && (
                    <>
                        {slideIdx > 0 && (
                            <button
                                type="button"
                                className="carousel-btn prev"
                                aria-label="Previous image"
                                onClick={() => setSlideIdx((i) => i - 1)}
                            >
                                <ChevronLeft size={18} />
                            </button>
                        )}
                        {slideIdx < images.length - 1 && (
                            <button
                                type="button"
                                className="carousel-btn next"
                                aria-label="Next image"
                                onClick={() => setSlideIdx((i) => i + 1)}
                            >
                                <ChevronRight size={18} />
                            </button>
                        )}
                        <div className="carousel-dots">
                            {images.map((_, i) => (
                                <span
                                    key={i}
                                    className={`carousel-dot ${i === slideIdx ? "active" : ""}`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* 2.1.10.3 Action Buttons Row */}
            <div className="post-actions-row">
                <div className="post-actions-left">
                    <button
                        type="button"
                        className={`post-action-btn ${isLiked ? "liked" : ""}`}
                        onClick={() => toggleLikePost(post.id, currentUser?.id)}
                        aria-label={isLiked ? "Unlike post" : "Like post"}
                    >
                        <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
                    </button>
                    <Link
                        to={`/post/${post.id}`}
                        className="post-action-btn"
                        aria-label="View comments"
                    >
                        <MessageCircle size={22} />
                    </Link>
                    <button
                        type="button"
                        className="post-action-btn"
                        onClick={() => setShowShareModal(true)}
                        aria-label="Share post"
                    >
                        <Send size={22} />
                    </button>
                </div>

                <button
                    type="button"
                    className={`post-action-btn ${isSaved ? "saved" : ""}`}
                    onClick={() => toggleSavePost(post.id)}
                    aria-label={isSaved ? "Unsave post" : "Save post"}
                >
                    <Bookmark size={22} fill={isSaved ? "currentColor" : "none"} />
                </button>
            </div>

            {/* 2.1.10.4 Likes, Caption & Comments Preview */}
            <div className="post-content-body">
                <p className="post-likes-count">{formatCount(post.likesCount)} likes</p>

                <p className="post-caption">
                    <Link
                        to={isOwnPost ? "/profile" : `/user/${author.username}`}
                        className="post-caption-user"
                    >
                        {author.username}
                    </Link>{" "}
                    {post.caption}
                </p>

                {postComments.length > 0 && (
                    <Link to={`/post/${post.id}`} className="post-view-comments">
                        View all {postComments.length} comments
                    </Link>
                )}

                {!post.commentsDisabled && (
                    <form onSubmit={handleCommentSubmit} className="post-comment-form">
                        <input
                            type="text"
                            placeholder="Add a comment..."
                            aria-label="Add a comment"
                            value={commentInput}
                            onChange={(e) => setCommentInput(e.target.value)}
                            className="post-comment-input"
                        />
                        <button
                            type="submit"
                            disabled={!commentInput.trim()}
                            className="post-comment-submit"
                        >
                            Post
                        </button>
                    </form>
                )}
            </div>

            {/* 2.1.10.5 Post Options Modal */}
            <Modal isOpen={showOptions} title="Post Options" onClose={() => setShowOptions(false)}>
                <div className="options-list">
                    <Link to={`/post/${post.id}`} onClick={() => setShowOptions(false)} className="option-item">
                        Go to post
                    </Link>
                    <button type="button" onClick={handleCopyLink} className="option-item">
                        Copy link
                    </button>
                    {isOwnPost ? (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowOptions(false);
                                    setShowEditModal(true);
                                }}
                                className="option-item"
                            >
                                Edit caption
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    toggleArchivePost(post.id);
                                    setShowOptions(false);
                                }}
                                className="option-item"
                            >
                                {post.isArchived ? "Unarchive post" : "Archive post"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    deletePost(post.id);
                                    setShowOptions(false);
                                }}
                                className="option-item danger"
                            >
                                Delete post
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    hidePost(post.id);
                                    setShowOptions(false);
                                }}
                                className="option-item"
                            >
                                Hide post
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowOptions(false);
                                    setShowReportModal(true);
                                }}
                                className="option-item danger"
                            >
                                Report post
                            </button>
                        </>
                    )}
                </div>
            </Modal>

            {/* 2.1.10.6 Share to Conversation Modal */}
            <Modal isOpen={showShareModal} title="Share to Messages" onClose={() => setShowShareModal(false)}>
                <div className="options-list">
                    {conversations.slice(0, 8).map((conv) => (
                        <button
                            key={conv.id}
                            type="button"
                            className="option-item"
                            onClick={() => handleShareToConversation(conv.id)}
                        >
                            Send to {conv.name}
                        </button>
                    ))}
                </div>
            </Modal>

            {/* 2.1.10.7 Edit Own Post Modal */}
            <Modal isOpen={showEditModal} title="Edit Post Caption" onClose={() => setShowEditModal(false)}>
                <form onSubmit={handleEditSave} className="modal-form-stack">
                    <textarea
                        rows={4}
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        aria-label="Edit caption"
                    />
                    <button type="submit" className="btn-primary">
                        Save Changes
                    </button>
                </form>
            </Modal>

            {/* 2.1.10.8 Report Demo Modal */}
            <Modal isOpen={showReportModal} title="Report Post (Demo)" onClose={() => setShowReportModal(false)}>
                <form onSubmit={handleReportSubmit} className="modal-form-stack">
                    <label htmlFor={`report-${post.id}`}>Select reason</label>
                    <select
                        id={`report-${post.id}`}
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                    >
                        <option>Spam or misleading</option>
                        <option>Inappropriate content</option>
                        <option>Harassment or bullying</option>
                        <option>Intellectual property</option>
                    </select>
                    <button type="submit" className="btn-primary">
                        Submit Demo Report
                    </button>
                </form>
            </Modal>
        </article>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Home Feed and Explore pages lo use cheyadaniki
export default PostCard;
