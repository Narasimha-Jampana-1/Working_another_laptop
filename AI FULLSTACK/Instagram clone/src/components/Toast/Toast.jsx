// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Post context nunchi toast state kosam
import { usePosts } from "../../context/PostContext";

// 1.2 Toast styling kosam
import "./Toast.css";


// ==========================================
// 2. TOAST COMPONENT
// ==========================================

// 2.1 Bottom screen lo short feedback banner chupistundi
function Toast() {
    // 2.1.1 Active toast state read chestundi
    const { toast } = usePosts();

    // 2.1.2 Toast lekapothe emi render cheyadu
    if (!toast) {
        return null;
    }

    // 2.1.3 Toast notification container
    return (
        <div
            className={`toast-banner toast-${toast.type}`}
            role="status"
            aria-live="polite"
        >
            {toast.message}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 App.jsx lo global ga mount cheyadaniki
export default Toast;
