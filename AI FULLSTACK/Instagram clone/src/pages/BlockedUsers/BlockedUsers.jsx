// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router navigation and icon kosam
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// 1.2 Auth and Post contexts kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";

// 1.3 Styling kosam
import "./BlockedUsers.css";


// ==========================================
// 2. BLOCKED USERS PAGE
// ==========================================

// 2.1 Manage and unblock blocked demo accounts
function BlockedUsers() {
    // 2.1.1 Contexts and navigation
    const { users, blockedIds, toggleBlock } = useAuth();
    const { showToast } = usePosts();
    const navigate = useNavigate();

    const blockedList = users.filter((u) => blockedIds.includes(u.id));

    // 2.1.2 BlockedUsers JSX
    return (
        <div className="page-container blocked-page">
            <header className="blocked-header">
                <button type="button" className="btn-secondary" onClick={() => navigate("/settings")}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Blocked Users ({blockedList.length})</h1>
            </header>

            <div className="card-surface blocked-card">
                {blockedList.length === 0 ? (
                    <p className="empty-state">You haven't blocked any accounts.</p>
                ) : (
                    blockedList.map((u) => (
                        <div key={u.id} className="blocked-row">
                            <div className="blocked-user-info">
                                <img src={u.avatar} alt={u.username} />
                                <div>
                                    <strong>@{u.username}</strong>
                                    <small>{u.fullName}</small>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => {
                                    toggleBlock(u.id);
                                    showToast(`Unblocked @${u.username}`, "info");
                                }}
                            >
                                Unblock
                            </button>
                        </div>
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
export default BlockedUsers;
