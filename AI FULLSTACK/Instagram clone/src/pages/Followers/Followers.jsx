// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router params and navigation kosam
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// 1.2 Auth context and ProfileCard kosam
import { useAuth } from "../../context/AuthContext";
import ProfileCard from "../../components/ProfileCard/ProfileCard";

// 1.3 Styling kosam
import "./Followers.css";


// ==========================================
// 2. FOLLOWERS LIST PAGE
// ==========================================

// 2.1 Current user leda selected user followers list chupistundi
function Followers() {
    // 2.1.1 Params and users lookup
    const { username } = useParams();
    const navigate = useNavigate();
    const { users, currentUser } = useAuth();

    const target = username
        ? users.find((u) => u.username === username)
        : currentUser;

    const followerUsers = (target?.followers || [])
        .map((id) => users.find((u) => u.id === id))
        .filter(Boolean);

    // 2.1.2 Followers JSX
    return (
        <div className="page-container follow-list-page">
            <header className="follow-list-header">
                <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Followers · @{target?.username}</h1>
            </header>

            <div className="card-surface follow-list-card">
                {followerUsers.length === 0 ? (
                    <p className="empty-state">No followers yet.</p>
                ) : (
                    followerUsers.map((u) => <ProfileCard key={u.id} user={u} />)
                )}
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Followers;
