// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// 1.2 Post context for toast feedback kosam
import { usePosts } from "../../context/PostContext";

// 1.3 Styling kosam
import "./HelpSupport.css";


// ==========================================
// 2. HELP & SUPPORT PAGE
// ==========================================

// 2.1 FAQs and simulated support request form
function HelpSupport() {
    // 2.1.1 Context and form state
    const { showToast } = usePosts();
    const navigate = useNavigate();
    const [subject, setSubject] = useState("");
    const [details, setDetails] = useState("");

    // 2.1.2 Submit support form
    function handleSubmit(e) {
        e.preventDefault();
        if (!subject.trim() || !details.trim()) {
            return;
        }
        showToast("Support message recorded locally (demo).", "success");
        setSubject("");
        setDetails("");
    }

    // 2.1.3 HelpSupport JSX
    return (
        <div className="page-container help-page">
            <header className="help-header">
                <button type="button" className="btn-secondary" onClick={() => navigate("/settings")}>
                    <ArrowLeft size={16} /> Back
                </button>
                <h1>Help & Support</h1>
            </header>

            <section className="card-surface help-faq-card">
                <h2>Frequently Asked Questions</h2>
                <div className="faq-item">
                    <strong>Where is my uploaded media stored?</strong>
                    <p>Uploaded images and videos are stored locally in your browser via IndexedDB and LocalStorage.</p>
                </div>
                <div className="faq-item">
                    <strong>Are messages and login real?</strong>
                    <p>No. This is a frontend-only portfolio application; authentication and messaging are simulated locally.</p>
                </div>
                <div className="faq-item">
                    <strong>How do I reset everything back to defaults?</strong>
                    <p>Go to Settings and click "Reset All Demo Data" to restore the original dataset.</p>
                </div>
            </section>

            <form onSubmit={handleSubmit} className="card-surface help-form-card">
                <h2>Send Demo Feedback</h2>
                <input
                    type="text"
                    placeholder="Subject..."
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-label="Feedback subject"
                />
                <textarea
                    rows={4}
                    placeholder="Describe your issue or suggestion..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    aria-label="Feedback details"
                />
                <button type="submit" className="btn-primary">
                    Submit Feedback
                </button>
            </form>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default HelpSupport;
