// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router navigation kosam
import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { Plus, Pin, VolumeX, Archive, Users } from "lucide-react";

// 1.3 Contexts and components kosam
import { useAuth } from "../../context/AuthContext";
import { useMessages } from "../../context/MessageContext";
import { formatTimeAgo } from "../../utils/formatDate";
import SearchBar from "../../components/SearchBar/SearchBar";
import Modal from "../../components/Modal/Modal";

// 1.4 Styling kosam
import "./Messages.css";


// ==========================================
// 2. DIRECT MESSAGES INBOX PAGE
// ==========================================

// 2.1 Simulated local conversation list with search, pin, mute, archive, and new chat
function Messages() {
    // 2.1.1 Contexts and navigation
    const { users, currentUser } = useAuth();
    const { conversations, toggleConvFlag, createConversation } = useMessages();
    const navigate = useNavigate();

    // 2.1.2 Search & filter states
    const [search, setSearch] = useState("");
    const [showArchived, setShowArchived] = useState(false);
    const [showNewModal, setShowNewModal] = useState(false);
    const [isGroupMode, setIsGroupMode] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [selectedUserIds, setSelectedUserIds] = useState([]);

    // 2.1.3 Filtered & pinned-first sorted conversations
    const visibleConversations = useMemo(() => {
        const q = search.trim().toLowerCase();
        return conversations
            .filter((c) => (showArchived ? c.archived : !c.archived))
            .filter((c) => c.name.toLowerCase().includes(q))
            .sort((a, b) => Number(b.pinned) - Number(a.pinned));
    }, [conversations, search, showArchived]);

    // 2.1.4 Start new individual or group chat
    function handleCreateChat(e) {
        e.preventDefault();
        if (selectedUserIds.length === 0) {
            return;
        }
        const conv = createConversation({
            participantIds: [currentUser.id, ...selectedUserIds],
            isGroup: isGroupMode || selectedUserIds.length > 1,
            name:
                isGroupMode || selectedUserIds.length > 1
                    ? groupName.trim() || "New Group"
                    : users.find((u) => u.id === selectedUserIds[0])?.fullName || "Chat"
        });
        setShowNewModal(false);
        setSelectedUserIds([]);
        setGroupName("");
        navigate(conv.isGroup ? `/messages/group/${conv.id}` : `/messages/${conv.id}`);
    }

    // 2.1.5 Toggle participant selection
    function toggleParticipant(uid) {
        setSelectedUserIds((prev) =>
            prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
        );
    }

    // 2.1.6 Messages Inbox JSX
    return (
        <div className="page-container messages-page">
            <header className="messages-header">
                <div>
                    <h1>Messages</h1>
                    <p className="messages-sim-note">
                        Simulated local conversations — messages are stored in your browser.
                    </p>
                </div>
                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setShowNewModal(true)}
                >
                    <Plus size={16} /> New Chat
                </button>
            </header>

            <div className="messages-toolbar">
                <SearchBar
                    value={search}
                    onChange={setSearch}
                    onClear={() => setSearch("")}
                    placeholder="Search conversations..."
                />
                <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowArchived((s) => !s)}
                >
                    <Archive size={16} /> {showArchived ? "Active" : "Archived"}
                </button>
            </div>

            <div className="card-surface conversations-list">
                {visibleConversations.length === 0 ? (
                    <div className="empty-state">
                        <p>No conversations found.</p>
                    </div>
                ) : (
                    visibleConversations.map((conv) => {
                        const lastMsg = conv.messages[conv.messages.length - 1];
                        const peerId = conv.participants.find((id) => id !== currentUser?.id);
                        const peer = users.find((u) => u.id === peerId) || users[1];
                        const chatRoute = conv.isGroup
                            ? `/messages/group/${conv.id}`
                            : `/messages/${conv.id}`;

                        return (
                            <div key={conv.id} className="conv-row">
                                <Link to={chatRoute} className="conv-link">
                                    {conv.isGroup ? (
                                        <div className="conv-group-avatar">
                                            <Users size={20} />
                                        </div>
                                    ) : (
                                        <img src={peer.avatar} alt={conv.name} className="conv-avatar" />
                                    )}

                                    <div className="conv-meta">
                                        <div className="conv-title-row">
                                            <strong>{conv.name}</strong>
                                            {conv.pinned && <Pin size={13} />}
                                            {conv.muted && <VolumeX size={13} />}
                                            {lastMsg && (
                                                <small>{formatTimeAgo(lastMsg.createdAt)}</small>
                                            )}
                                        </div>
                                        <p className="conv-preview">
                                            {lastMsg ? lastMsg.text || "Sent an attachment" : "No messages yet"}
                                        </p>
                                    </div>

                                    {conv.unreadCount > 0 && (
                                        <span className="conv-unread-badge">{conv.unreadCount}</span>
                                    )}
                                </Link>

                                <div className="conv-quick-actions">
                                    <button
                                        type="button"
                                        onClick={() => toggleConvFlag(conv.id, "pinned")}
                                        title="Pin conversation"
                                        aria-label="Pin conversation"
                                    >
                                        <Pin size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleConvFlag(conv.id, "muted")}
                                        title="Mute conversation"
                                        aria-label="Mute conversation"
                                    >
                                        <VolumeX size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleConvFlag(conv.id, "archived")}
                                        title="Archive conversation"
                                        aria-label="Archive conversation"
                                    >
                                        <Archive size={15} />
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <Modal isOpen={showNewModal} title="New Conversation" onClose={() => setShowNewModal(false)}>
                <form onSubmit={handleCreateChat} className="new-chat-form">
                    <label className="group-toggle-row">
                        <input
                            type="checkbox"
                            checked={isGroupMode}
                            onChange={(e) => setIsGroupMode(e.target.checked)}
                        />
                        <span>Create Group Chat</span>
                    </label>

                    {(isGroupMode || selectedUserIds.length > 1) && (
                        <input
                            type="text"
                            placeholder="Group name..."
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            aria-label="Group name"
                        />
                    )}

                    <div className="user-select-list">
                        {users.slice(1, 16).map((u) => (
                            <label key={u.id} className="user-select-item">
                                <input
                                    type="checkbox"
                                    checked={selectedUserIds.includes(u.id)}
                                    onChange={() => toggleParticipant(u.id)}
                                />
                                <img src={u.avatar} alt={u.username} />
                                <span>@{u.username}</span>
                            </label>
                        ))}
                    </div>

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={selectedUserIds.length === 0}
                    >
                        Start Conversation
                    </button>
                </form>
            </Modal>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Messages;
