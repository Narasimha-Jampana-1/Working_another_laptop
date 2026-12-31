// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Router redirect kosam
import { Navigate, useLocation } from "react-router-dom";

// 1.2 Auth context kosam
import { useAuth } from "../../context/AuthContext";

// 1.3 Component styling kosam
import "./ProtectedRoute.css";


// ==========================================
// 2. PROTECTED ROUTE COMPONENT
// ==========================================

// 2.1 Demo session lekapothe Login page ki redirect chestundi
function ProtectedRoute({ children }) {
    // 2.1.1 Current logged-in user and location read chestundi
    const { currentUser } = useAuth();
    const location = useLocation();

    // 2.1.2 Unauthenticated user ni login ki pampistundi
    if (!currentUser) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 2.1.3 Authenticated user ki protected page render chestundi
    return <div className="protected-route-wrapper">{children}</div>;
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default ProtectedRoute;
