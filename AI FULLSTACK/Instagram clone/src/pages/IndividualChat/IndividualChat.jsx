// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router params kosam
import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { ArrowLeft, Send, Image as ImageIcon, Smile, Trash2, Edit2 } from "lucide-react";

// 1.3 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { useMessages } from "../../context/MessageContext";
import { usePosts } from "../../context/PostContext";
import { fileToDataUrl } from "../../services/mediaService";
import { formatTimeAgo } from "../../utils/formatDate";

// 1.4 Styling kosam
import "./IndividualChat.css";


// ==========================================
// 2. INDIVIDUAL CHAT PAGE
// ==========================================

// 2.1 Simulated 1-on-1 chat with drafts, attachments, emoji, edit/delete, and shared posts
function IndividualChat() {
    // 2.1.1 Params and contexts
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const { users, currentUser } = useAuth();
    const { posts } = usePosts();
    const {
        conversations,
        drafts,
        setDraft,
        sendMessage,
        editMessage,
        deleteMessage,
        toggleMessageReaction,
        markConversationRead
    } = useMessages();

    // 2.1.2 Local chat UI states
    const [replyTo, setReplyTo] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [showEmojis, setShowEmojis] = useState(false);
    const [peerTyping, setPeerTyping] = useState(false);
    const bottomRef = useRef(null);

    const conv = conversations.find((c) => c.id === conversationId);
    const draftText = drafts[conversationId] || "";

    // 2.1.3 Mark read & scroll to bottom on new messages
    useEffect(() => {
        if (conv) {
            markConversationRead(conv.id);
        }
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conv?.messages?.length, conversationId]);

    if (!conv) {
        return (
            <div className="page-container card-surface empty-state">
                <h2>Conversation not found</h2>
                <button type="button" className="btn-primary" onClick={() => navigate("/messages")}>
                    Back to Messages
                </button>
            </div>
        );
    }

    const peerId = conv.participants.find((id) => id !== currentUser?.id);
    const peer = users.find((u) => u.id === peerId) || users[1];

    // 2.1.4 Send or save edited message
    function handleSubmit(e) {
        e.preventDefault();
        if (!draftText.trim()) {
            return;
        }
        if (editingId) {
            editMessage(conv.id, editingId, draftText);
            setEditingId(null);
            setDraft(conv.id, "");
        } else {
            sendMessage(conv.id, {
                senderId: currentUser.id,
                text: draftText,
                replyToId: replyTo?.id || null
            });
            setReplyTo(null);
            // 2.1.4.1 Brief simulated typing indicator
            setPeerTyping(true);
            window.setTimeout(() => setPeerTyping(false), 1400);
        }
    }

    // 2.1.5 Image attachment handler
    async function handleImageAttach(e) {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        const url = await fileToDataUrl(file);
        sendMessage(conv.id, {
            senderId: currentUser.id,
            text: "",
            image: url
        });
    }

    // 2.1.6 IndividualChat JSX
    return (
        <div className="page-container chat-page">
            <header className="card-surface chat-header">
                <button type="button" onClick={() => navigate("/messages")} aria-label="Back">
                    <ArrowLeft size={20} />
                </button>
                <Link to={`/user/${peer.username}`} className="chat-peer-info">
                    <img src={peer.avatar} alt={peer.username} />
                    <div>
                        <strong>{peer.fullName}</strong>
                        <small>Simulated online · Local demo chat</small>
                    </div>
                </Link>
            </header>

            <div className="card-surface chat-messages-box">
                {conv.messages.map((msg) => {
                    const isMine = msg.senderId === currentUser?.id;
                    const sharedPost = msg.sharedPostId
                        ? posts.find((p) => p.id === msg.sharedPostId)
                        : null;

                    return (
                        <div key={msg.id} className={`chat-bubble-wrap ${isMine ? "mine" : "theirs"}`}>
                            <div className="chat-bubble">
                                {msg.replyToId && <small className="chat-reply-tag">Replied to message</small>}
                                {msg.image && <img src={msg.image} alt="Attachment" className="chat-attach-img" />}
                                {sharedPost && (
                                    <Link to={`/post/${sharedPost.id}`} className="chat-shared-post">
                                        <img src={sharedPost.images[0]} alt="Shared post" />
                                        <span>View shared post</span>
                                    </Link>
                                )}
                                {msg.text && <p>{msg.text}</p>}
                                <div className="chat-bubble-meta">
                                    <span>{formatTimeAgo(msg.createdAt)}</span>
                                    {msg.edited && <span>(edited)</span>}
                                    {isMine && <span>✓✓</span>}
                                </div>
                                {msg.reactions?.length > 0 && (
                                    <div className="chat-reactions">{msg.reactions.join(" ")}</div>
                                )}
                            </div>

                            <div className="chat-msg-tools">
                                <button type="button" onClick={() => toggleMessageReaction(conv.id, msg.id, "❤️")}>
                                    ❤️
                                </button>
                                <button type="button" onClick={() => setReplyTo(msg)}>
                                    Reply
                                </button>
                                {isMine && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(msg.id);
                                                setDraft(conv.id, msg.text);
                                            }}
                                            aria-label="Edit message"
                                        >
                                            <Edit2 size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteMessage(conv.id, msg.id)}
                                            aria-label="Delete message"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
                {peerTyping && (
                    <div className="chat-typing-indicator">
                        {peer.username} is typing (simulated)...
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="card-surface chat-composer">
                {replyTo && (
                    <div className="chat-reply-banner">
                        <span>Replying to: {replyTo.text || "Attachment"}</span>
                        <button type="button" onClick={() => setReplyTo(null)}>
                            Cancel
                        </button>
                    </div>
                )}
                {showEmojis && (
                    <div className="emoji-bar">
                        {["😀", "🔥", "❤️", "👏", "🎉", "🙌"].map((em) => (
                            <button
                                key={em}
                                type="button"
                                onClick={() => setDraft(conv.id, `${draftText}${em}`)}
                            >
                                {em}
                            </button>
                        ))}
                    </div>
                )}

                <div className="chat-input-row">
                    <button
                        type="button"
                        onClick={() => setShowEmojis((s) => !s)}
                        aria-label="Toggle emojis"
                    >
                        <Smile size={20} />
                    </button>
                    <label className="chat-upload-btn" aria-label="Attach image">
                        <ImageIcon size={20} />
                        <input type="file" accept="image/*" onChange={handleImageAttach} hidden />
                    </label>
                    <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraft(conv.id, e.target.value)}
                        placeholder={editingId ? "Edit your message..." : "Message..."}
                        aria-label="Message input"
                    />
                    <button type="submit" className="btn-primary" aria-label="Send">
                        <Send size={16} />
                    </button>
                </div>
            </form>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default IndividualChat;
