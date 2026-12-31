// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router params kosam
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { ArrowLeft, Heart, Bookmark, FolderPlus } from "lucide-react";

// 1.3 Contexts and components kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { formatTimeAgo } from "../../utils/formatDate";
import { formatCount } from "../../utils/helpers";
import CommentCard from "../../components/CommentCard/CommentCard";
import Modal from "../../components/Modal/Modal";

// 1.4 Styling kosam
import "./PostDetails.css";


// ==========================================
// 2. POST DETAILS PAGE
// ==========================================

// 2.1 Detailed post view with full comments section and collection assignment
function PostDetails() {
    // 2.1.1 Route params and contexts
    const { postId } = useParams();
    const navigate = useNavigate();
    const { users, currentUser } = useAuth();
    const {
        posts,
        comments,
        savedPostIds,
        collections,
        toggleLikePost,
        toggleSavePost,
        togglePostInCollection,
        addComment
    } = usePosts();

    // 2.1.2 Comment & modal states
    const [commentText, setCommentText] = useState("");
    const [replyTarget, setReplyTarget] = useState(null);
    const [showColModal, setShowColModal] = useState(false);

    const post = posts.find((p) => p.id === postId);

    // 2.1.3 Not found fallback
    if (!post) {
        return (
            <div className="page-container card-surface empty-state">
                <h2>Post not found</h2>
                <button type="button" className="btn-primary" onClick={() => navigate("/")}>
                    Back to Feed
                </button>
            </div>
        );
    }

    const author = users.find((u) => u.id === post.userId) || users[0];
    const isLiked = post.likes?.includes(currentUser?.id);
    const isSaved = savedPostIds.includes(post.id);
    const topComments = comments.filter((c) => c.postId === post.id && !c.parentId);

    // 2.1.4 Submit comment or reply
    function handleCommentSubmit(e) {
        e.preventDefault();
        if (!commentText.trim()) {
            return;
        }
        addComment({
            postId: post.id,
            userId: currentUser.id,
            text: commentText,
            parentId: replyTarget?.id || null
        });
        setCommentText("");
        setReplyTarget(null);
    }

    // 2.1.5 PostDetails JSX
    return (
        <div className="page-container post-details-page">
            <div className="details-top-bar">
                <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Back
                </button>
                <Link to={`/post/${post.id}/comments`} className="btn-secondary">
                    Full Comments View
                </Link>
            </div>

            <div className="card-surface post-details-card">
                <div className="details-media-col">
                    <img
                        src={post.images[0]}
                        alt={post.caption}
                        style={{ filter: post.filterCss || "none" }}
                    />
                </div>

                <div className="details-info-col">
                    <header className="details-header">
                        <Link to={`/user/${author.username}`} className="details-author">
                            <img src={author.avatar} alt={author.username} />
                            <div>
                                <strong>{author.username}</strong>
                                <span>{post.location || formatTimeAgo(post.createdAt)}</span>
                            </div>
                        </Link>
                    </header>

                    <div className="details-comments-scroll">
                        <p className="details-caption">
                            <strong>{author.username}</strong> {post.caption}
                        </p>

                        {topComments.length === 0 ? (
                            <p className="details-no-comments">No comments yet. Start the conversation!</p>
                        ) : (
                            topComments.map((c) => (
                                <CommentCard
                                    key={c.id}
                                    comment={c}
                                    replies={comments.filter((rep) => rep.parentId === c.id)}
                                    onReply={(target) => setReplyTarget(target)}
                                />
                            ))
                        )}
                    </div>

                    <div className="details-actions-bar">
                        <button
                            type="button"
                            className={`post-action-btn ${isLiked ? "liked" : ""}`}
                            onClick={() => toggleLikePost(post.id, currentUser?.id)}
                        >
                            <Heart size={20} fill={isLiked ? "currentColor" : "none"} />{" "}
                            <span>{formatCount(post.likesCount)}</span>
                        </button>
                        <button
                            type="button"
                            className={`post-action-btn ${isSaved ? "saved" : ""}`}
                            onClick={() => toggleSavePost(post.id)}
                        >
                            <Bookmark size={20} fill={isSaved ? "currentColor" : "none"} />
                        </button>
                        <button
                            type="button"
                            className="post-action-btn"
                            onClick={() => setShowColModal(true)}
                            aria-label="Add to collection"
                        >
                            <FolderPlus size={20} />
                        </button>
                    </div>

                    {!post.commentsDisabled && (
                        <form onSubmit={handleCommentSubmit} className="details-comment-form">
                            {replyTarget && (
                                <div className="replying-banner">
                                    <span>Replying to comment</span>
                                    <button type="button" onClick={() => setReplyTarget(null)}>
                                        Cancel
                                    </button>
                                </div>
                            )}
                            <div className="details-input-row">
                                <input
                                    type="text"
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    placeholder="Add a comment..."
                                    aria-label="Add a comment"
                                />
                                <button type="submit" className="btn-primary" disabled={!commentText.trim()}>
                                    Post
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            <Modal isOpen={showColModal} title="Save to Collection" onClose={() => setShowColModal(false)}>
                <div className="options-list">
                    {collections.map((col) => {
                        const included = col.postIds.includes(post.id);
                        return (
                            <button
                                key={col.id}
                                type="button"
                                className="option-item"
                                onClick={() => togglePostInCollection(col.id, post.id)}
                            >
                                {included ? "✓ " : "+ "} {col.name} ({col.postIds.length})
                            </button>
                        );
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
export default PostDetails;
