// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router navigation and icon kosam
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// 1.2 Auth context and date formatter kosam
import { useAuth } from "../../context/AuthContext";
import { formatTimeAgo } from "../../utils/formatDate";

// 1.3 Styling kosam
import "./ActivityHistory.css";


// ==========================================
// 2. ACTIVITY HISTORY PAGE
// ==========================================

// 2.1 User session lo jarigina local actions log chupistundi
function ActivityHistory() {
    // 2.1.1 Context and navigation
    const { activityLog } = useAuth();
    const navigate = useNavigate();

    // 2.1.2 ActivityHistory JSX
    return (
        <div className="page-container activity-page">
            <header className="activity-header">
                <button type="button" className="btn-secondary" onClick={() => navigate("/settings")}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Activity History</h1>
            </header>

            <div className="card-surface activity-list-card">
                {activityLog.length === 0 ? (
                    <p className="empty-state">No recent activity recorded.</p>
                ) : (
                    activityLog.map((item) => (
                        <div key={item.id} className="activity-row">
                            <span>{item.action}</span>
                            <small>{formatTimeAgo(item.createdAt)}</small>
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
export default ActivityHistory;
