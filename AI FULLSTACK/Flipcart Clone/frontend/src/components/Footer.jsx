// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Footer styling import
import "./Footer.css";


// ==========================================
// 2. FOOTER COMPONENT
// ==========================================

// 2.1 SNR COMMERS global footer chupistundi
function Footer({ onNavigate }) {

    // ==========================================
    // 3. JSX UI RENDER
    // ==========================================

    // 3.1 Footer layout return chestundi
    return (
        <footer className="snr-footer">
            {/* 3.2 Footer columns */}
            <div className="snr-footer-grid">
                <div>
                    <h3 className="snr-footer-brand">SNR COMMERS</h3>
                    <p className="snr-footer-text">
                        Original React e-commerce learning project with simulated shopping,
                        cart, wishlist, and order tracking.
                    </p>
                </div>

                <div>
                    <h4 className="snr-footer-heading">Quick Links</h4>
                    <ul className="snr-footer-links">
                        <li>
                            <button type="button" onClick={() => onNavigate("dashboard")}>
                                Home Store
                            </button>
                        </li>
                        <li>
                            <button type="button" onClick={() => onNavigate("wishlist")}>
                                My Wishlist
                            </button>
                        </li>
                        <li>
                            <button type="button" onClick={() => onNavigate("cart")}>
                                Shopping Cart
                            </button>
                        </li>
                        <li>
                            <button type="button" onClick={() => onNavigate("profile")}>
                                Orders &amp; Profile
                            </button>
                        </li>
                    </ul>
                </div>

                <div>
                    <h4 className="snr-footer-heading">Policies (Demo)</h4>
                    <p className="snr-footer-text">
                        7-Day Demo Return Policy • Simulated Payments Only • No real transactions.
                    </p>
                </div>
            </div>

            {/* 3.3 Copyright bar */}
            <div className="snr-footer-bottom">
                © 2026 SNR COMMERS • Built with React &amp; Vite
            </div>
        </footer>
    );
}


// ==========================================
// 4. EXPORT
// ==========================================

// 4.1 UserDashboard lo import cheyadaniki export chestundi
export default Footer;
