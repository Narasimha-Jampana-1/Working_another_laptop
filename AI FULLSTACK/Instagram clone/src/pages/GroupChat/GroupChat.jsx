// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router params kosam
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { ArrowLeft, Send, Users, Smile, Trash2 } from "lucide-react";

// 1.3 Contexts and date helper kosam
import { useAuth } from "../../context/AuthContext";
import { useMessages } from "../../context/MessageContext";
import { formatTimeAgo } from "../../utils/formatDate";

// 1.4 GroupChat styling kosam
import "./GroupChat.css";


// ==========================================
// 2. GROUP CHAT PAGE
// ==========================================

// 2.1 Simulated multi-participant group chat room
function GroupChat() {
    // 2.1.1 Params and contexts
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const { users, currentUser } = useAuth();
    const {
        conversations,
        drafts,
        setDraft,
        sendMessage,
        deleteMessage,
        markConversationRead
    } = useMessages();

    const [showEmojis, setShowEmojis] = useState(false);
    const bottomRef = useRef(null);

    const conv = conversations.find((c) => c.id === conversationId);
    const draftText = drafts[conversationId] || "";

    // 2.1.2 Mark read & auto-scroll
    useEffect(() => {
        if (conv) {
            markConversationRead(conv.id);
        }
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conv?.messages?.length, conversationId]);

    if (!conv) {
        return (
            <div className="page-container card-surface empty-state">
                <h2>Group chat not found</h2>
                <button type="button" className="btn-primary" onClick={() => navigate("/messages")}>
                    Back to Messages
                </button>
            </div>
        );
    }

    // 2.1.3 Send group message
    function handleSubmit(e) {
        e.preventDefault();
        if (!draftText.trim()) {
            return;
        }
        sendMessage(conv.id, {
            senderId: currentUser.id,
            text: draftText
        });
    }

    // 2.1.4 GroupChat JSX
    return (
        <div className="page-container group-chat-page">
            <header className="card-surface group-chat-header">
                <button type="button" onClick={() => navigate("/messages")} aria-label="Back">
                    <ArrowLeft size={20} />
                </button>
                <div className="group-avatar-badge">
                    <Users size={20} />
                </div>
                <div>
                    <strong>{conv.name}</strong>
                    <small>{conv.participants.length} members · Simulated group chat</small>
                </div>
            </header>

            <div className="card-surface group-messages-box">
                {conv.messages.map((msg) => {
                    const isMine = msg.senderId === currentUser?.id;
                    const sender = users.find((u) => u.id === msg.senderId);
                    return (
                        <div key={msg.id} className={`group-bubble-wrap ${isMine ? "mine" : "theirs"}`}>
                            {!isMine && <small className="group-sender-name">@{sender?.username}</small>}
                            <div className="group-bubble">
                                <p>{msg.text}</p>
                                <small>{formatTimeAgo(msg.createdAt)}</small>
                            </div>
                            {isMine && (
                                <button
                                    type="button"
                                    className="group-delete-btn"
                                    onClick={() => deleteMessage(conv.id, msg.id)}
                                    aria-label="Delete message"
                                >
                                    <Trash2 size={12} />
                                </button>
                            )}
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="card-surface group-composer">
                {showEmojis && (
                    <div className="group-emoji-bar">
                        {["🔥", "👏", "❤️", "🙌", "🚀"].map((em) => (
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
                <div className="group-input-row">
                    <button type="button" onClick={() => setShowEmojis((s) => !s)} aria-label="Emojis">
                        <Smile size={20} />
                    </button>
                    <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraft(conv.id, e.target.value)}
                        placeholder={`Message ${conv.name}...`}
                        aria-label="Group message input"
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
export default GroupChat;
