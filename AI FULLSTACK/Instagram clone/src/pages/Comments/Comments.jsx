// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router params kosam
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

// 1.2 Icons, contexts, and CommentCard kosam
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import CommentCard from "../../components/CommentCard/CommentCard";

// 1.3 Styling kosam
import "./Comments.css";


// ==========================================
// 2. COMMENTS SECTION PAGE
// ==========================================

// 2.1 Dedicated comments page for any post
function Comments() {
    // 2.1.1 Params and contexts
    const { postId } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { posts, comments, addComment } = usePosts();

    const [text, setText] = useState("");
    const [replyTo, setReplyTo] = useState(null);

    const post = posts.find((p) => p.id === postId);
    const rootComments = comments.filter((c) => c.postId === postId && !c.parentId);

    // 2.1.2 Add comment submit
    function handleSubmit(e) {
        e.preventDefault();
        if (!text.trim()) {
            return;
        }
        addComment({
            postId,
            userId: currentUser.id,
            text,
            parentId: replyTo?.id || null
        });
        setText("");
        setReplyTo(null);
    }

    // 2.1.3 Comments UI render
    return (
        <div className="page-container comments-page">
            <div className="comments-top-bar">
                <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Comments ({rootComments.length})</h1>
            </div>

            {post && (
                <div className="card-surface comments-post-summary">
                    <img src={post.images[0]} alt={post.caption} />
                    <p>{post.caption}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="card-surface comments-composer">
                {replyTo && (
                    <div className="comments-reply-tag">
                        <span>Replying to comment</span>
                        <button type="button" onClick={() => setReplyTo(null)}>
                            Clear
                        </button>
                    </div>
                )}
                <div className="comments-input-group">
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Write a comment..."
                        aria-label="Write a comment"
                    />
                    <button type="submit" className="btn-primary" disabled={!text.trim()}>
                        Post
                    </button>
                </div>
            </form>

            <div className="card-surface comments-list-card">
                {rootComments.length === 0 ? (
                    <p className="empty-state">No comments yet. Be the first to comment!</p>
                ) : (
                    rootComments.map((c) => (
                        <CommentCard
                            key={c.id}
                            comment={c}
                            replies={comments.filter((r) => r.parentId === c.id)}
                            onReply={(target) => setReplyTo(target)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Comments;
