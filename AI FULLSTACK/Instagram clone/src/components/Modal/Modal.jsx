// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React effect hook Escape key kosam
import { useEffect } from "react";

// 1.2 Close icon kosam
import { X } from "lucide-react";

// 1.3 Modal styling kosam
import "./Modal.css";


// ==========================================
// 2. MODAL COMPONENT
// ==========================================

// 2.1 Reusable accessible dialog modal
function Modal({ isOpen, title, onClose, children }) {
    // 2.1.1 Escape key press tho modal close chestundi
    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                onClose();
            }
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    // 2.1.2 Closed state lo null return
    if (!isOpen) {
        return null;
    }

    // 2.1.3 Backdrop and modal card render
    return (
        <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={onClose}
        >
            <div
                className="modal-card"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h3>{title}</h3>
                    <button
                        type="button"
                        className="modal-close-btn"
                        aria-label="Close modal"
                        onClick={onClose}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Other components lo reuse cheyadaniki
export default Modal;
