// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router link and icon kosam
import { Link } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

// 1.2 Styling kosam
import "./ErrorPage.css";


// ==========================================
// 2. ERROR PAGE COMPONENT
// ==========================================

// 2.1 Application-level fallback error route
function ErrorPage() {
    // 2.1.1 Error UI render
    return (
        <div className="error-page-container">
            <div className="card-surface error-page-card">
                <AlertTriangle size={40} className="error-page-icon" />
                <h1>Something went wrong</h1>
                <p>An unexpected issue occurred while loading this page.</p>
                <Link to="/" className="btn-primary">
                    Return to Home Feed
                </Link>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default ErrorPage;
