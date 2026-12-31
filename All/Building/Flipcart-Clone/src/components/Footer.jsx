function Footer() {
    return (
        <footer className="footer">

            {/* 1. About Section */}
            <div className="footer-section">
                <h3>About</h3>
                <p>About Us</p>
                <p>Contact Us</p>
                <p>Careers</p>
            </div>

            {/* 2. Help Section */}
            <div className="footer-section">
                <h3>Help</h3>
                <p>Payments</p>
                <p>Shipping</p>
                <p>Returns</p>
            </div>

            {/* 3. Consumer Policy */}
            <div className="footer-section">
                <h3>Consumer Policy</h3>
                <p>Terms of Use</p>
                <p>Privacy Policy</p>
                <p>Cancellation</p>
            </div>

            {/* 4. Project Information */}
            <div className="footer-section">
                <h3>Flipkart Clone</h3>
                <p>Frontend Practice Project</p>
                <p>Developed by Narasimha</p>
            </div>

            {/* FUTURE: Add working navigation links */}

        </footer>
    );
}

export default Footer;