// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Loader styling kosam
import "./Loader.css";


// ==========================================
// 2. LOADER & SKELETON COMPONENT
// ==========================================

// 2.1 Spinner leda post skeleton chupistundi
function Loader({ variant = "spinner", label = "Loading..." }) {
    // 2.1.1 Feed post skeleton variant
    if (variant === "skeleton") {
        return (
            <div className="skeleton-card" aria-busy="true" aria-label={label}>
                <div className="skeleton-header">
                    <div className="skeleton-avatar shimmer" />
                    <div className="skeleton-lines">
                        <div className="skeleton-line short shimmer" />
                        <div className="skeleton-line tiny shimmer" />
                    </div>
                </div>
                <div className="skeleton-media shimmer" />
            </div>
        );
    }

    // 2.1.2 Compact spinner variant
    return (
        <div className="loader-center" role="status" aria-label={label}>
            <div className="loader-spinner" />
            <span className="loader-label">{label}</span>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Suspense and loading states lo use cheyadaniki
export default Loader;
