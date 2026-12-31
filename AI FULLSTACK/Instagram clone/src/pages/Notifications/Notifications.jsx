// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router navigation kosam
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { CheckCheck, Trash2 } from "lucide-react";

// 1.3 Contexts and date helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { formatTimeAgo, getDateGroup } from "../../utils/formatDate";

// 1.4 Styling kosam
import "./Notifications.css";


// ==========================================
// 2. NOTIFICATIONS PAGE
// ==========================================

// 2.1 Grouped notifications with filters, mark-as-read, and deep navigation
function Notifications() {
    // 2.1.1 Contexts and navigation
    const { users } = useAuth();
    const {
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification
    } = usePosts();
    const navigate = useNavigate();

    const [filterType, setFilterType] = useState("all");

    // 2.1.2 Filter and group notifications by date
    const grouped = useMemo(() => {
        const filtered = notifications.filter((n) => {
            if (filterType === "all") {
                return true;
            }
            if (filterType === "follow") {
                return n.type === "follow" || n.type === "follow_request";
            }
            return n.type === filterType;
        });

        const groups = { Today: [], "This Week": [], Earlier: [] };
        filtered.forEach((n) => {
            const label = getDateGroup(n.createdAt);
            groups[label].push(n);
        });
        return groups;
    }, [notifications, filterType]);

    // 2.1.3 Navigate to relevant post, profile, or conversation
    function handleOpenNotification(n) {
        markNotificationRead(n.id);
        const actor = users.find((u) => u.id === n.actorId);
        if (n.postId) {
            navigate(`/post/${n.postId}`);
        } else if (n.conversationId) {
            navigate(`/messages/${n.conversationId}`);
        } else if (actor) {
            navigate(`/user/${actor.username}`);
        }
    }

    // 2.1.4 Notifications JSX
    return (
        <div className="page-container notifications-page">
            <header className="notif-header">
                <h1>Notifications</h1>
                <button
                    type="button"
                    className="btn-secondary"
                    onClick={markAllNotificationsRead}
                >
                    <CheckCheck size={16} /> Mark all read
                </button>
            </header>

            <div className="notif-filters">
                {[
                    ["all", "All"],
                    ["like", "Likes"],
                    ["comment", "Comments"],
                    ["follow", "Follows"],
                    ["mention", "Mentions"]
                ].map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        className={`explore-cat-pill ${filterType === key ? "active" : ""}`}
                        onClick={() => setFilterType(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {Object.entries(grouped).map(([groupName, items]) =>
                items.length > 0 ? (
                    <section key={groupName} className="card-surface notif-group-card">
                        <h2>{groupName}</h2>
                        <div className="notif-list">
                            {items.map((n) => {
                                const actor = users.find((u) => u.id === n.actorId) || users[0];
                                return (
                                    <div
                                        key={n.id}
                                        className={`notif-row ${n.read ? "" : "unread"}`}
                                    >
                                        <button
                                            type="button"
                                            className="notif-click-area"
                                            onClick={() => handleOpenNotification(n)}
                                        >
                                            <img src={actor.avatar} alt={actor.username} />
                                            <div className="notif-text">
                                                <span>
                                                    <strong>{actor.username}</strong> {n.text}
                                                </span>
                                                <small>{formatTimeAgo(n.createdAt)}</small>
                                            </div>
                                        </button>
                                        <button
                                            type="button"
                                            className="notif-delete-btn"
                                            onClick={() => deleteNotification(n.id)}
                                            aria-label="Delete notification"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                ) : null
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Notifications;
