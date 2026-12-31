// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React Component class error boundary kosam
import { Component } from "react";

// 1.2 ErrorBoundary styling kosam
import "./ErrorBoundary.css";


// ==========================================
// 2. ERROR BOUNDARY CLASS COMPONENT
// ==========================================

// 2.1 Child components lo unexpected JS errors catch chestundi
class ErrorBoundary extends Component {
    // 2.1.1 Initial error state setup
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    // 2.1.2 Render phase lo error vasthe state update chestundi
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || "Something went wrong."
        };
    }

    // 2.1.3 Reload button handler
    handleReload = () => {
        this.setState({ hasError: false, message: "" });
        window.location.href = "/";
    };

    // 2.1.4 Fallback UI leda normal children render chestundi
    render() {
        // 2.1.4.1 Error unte friendly fallback screen chupistundi
        if (this.state.hasError) {
            return (
                <div className="error-boundary-box">
                    <h2>Unexpected Error</h2>
                    <p>{this.state.message}</p>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={this.handleReload}
                    >
                        Return to Home
                    </button>
                </div>
            );
        }

        // 2.1.4.2 Error lekapothe children render chestundi
        return this.props.children;
    }
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 App wrapper lo use cheyadaniki
export default ErrorBoundary;
