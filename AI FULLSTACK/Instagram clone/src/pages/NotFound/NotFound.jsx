// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router link kosam
import { Link } from "react-router-dom";

// 1.2 Styling kosam
import "./NotFound.css";


// ==========================================
// 2. NOT FOUND (404) PAGE
// ==========================================

// 2.1 Unknown routes ki 404 screen chupistundi
function NotFound() {
    // 2.1.1 404 UI render
    return (
        <div className="notfound-container">
            <div className="card-surface notfound-card">
                <span className="notfound-code">404</span>
                <h1>Page Not Found</h1>
                <p>The page you are looking for doesn't exist or has been moved.</p>
                <Link to="/" className="btn-primary">
                    Go to Home
                </Link>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo wildcard route kosam
export default NotFound;
