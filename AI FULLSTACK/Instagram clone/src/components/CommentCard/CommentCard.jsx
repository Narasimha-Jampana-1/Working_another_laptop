// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Icons and Router link kosam
import { Link } from "react-router-dom";
import { Heart, Trash2, Reply } from "lucide-react";

// 1.2 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { formatTimeAgo } from "../../utils/formatDate";
import { getFallbackImage } from "../../utils/helpers";

// 1.3 Styling kosam
import "./CommentCard.css";


// ==========================================
// 2. COMMENT CARD COMPONENT
// ==========================================

// 2.1 Single comment with like, reply, and delete own comment actions
function CommentCard({ comment, replies = [], onReply }) {
    // 2.1.1 Users and current user lookup
    const { users, currentUser } = useAuth();
    const { toggleLikeComment, deleteComment } = usePosts();

    const author = users.find((u) => u.id === comment.userId) || {
        username: "user",
        avatar: "/images/avatars/u1.svg"
    };
    const isLiked = comment.likes?.includes(currentUser?.id);
    const isOwn = comment.userId === currentUser?.id;

    // 2.1.2 Comment item JSX
    return (
        <div className="comment-item">
            <div className="comment-main">
                <Link to={`/user/${author.username}`}>
                    <img
                        src={author.avatar}
                        alt={author.username}
                        className="comment-avatar"
                        onError={(e) => {
                            e.currentTarget.src = getFallbackImage("U");
                        }}
                    />
                </Link>

                <div className="comment-body">
                    <p className="comment-text">
                        <Link to={`/user/${author.username}`} className="comment-author">
                            {author.username}
                        </Link>{" "}
                        {comment.text}
                    </p>

                    <div className="comment-meta">
                        <span>{formatTimeAgo(comment.createdAt)}</span>
                        <span>{comment.likes?.length || 0} likes</span>
                        {onReply && (
                            <button
                                type="button"
                                className="comment-meta-btn"
                                onClick={() => onReply(comment)}
                            >
                                <Reply size={12} /> Reply
                            </button>
                        )}
                        {isOwn && (
                            <button
                                type="button"
                                className="comment-meta-btn danger"
                                onClick={() => deleteComment(comment.id)}
                                aria-label="Delete comment"
                            >
                                <Trash2 size={12} /> Delete
                            </button>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    className={`comment-like-btn ${isLiked ? "liked" : ""}`}
                    onClick={() => toggleLikeComment(comment.id, currentUser?.id)}
                    aria-label="Like comment"
                >
                    <Heart size={14} fill={isLiked ? "currentColor" : "none"} />
                </button>
            </div>

            {replies.length > 0 && (
                <div className="comment-replies">
                    {replies.map((rep) => (
                        <CommentCard key={rep.id} comment={rep} />
                    ))}
                </div>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 PostDetails and Comments pages lo use cheyadaniki
export default CommentCard;
