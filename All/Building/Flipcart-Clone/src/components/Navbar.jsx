import logo from "../assets/logo.png";
import SearchBar from "./SearchBar";

function Navbar() {
    return (
        <nav className="navbar">
            <img src={logo} alt="Flipkart Logo" width="120" />
            <SearchBar />
            <button className="account-btn" type="button">
    👤 Account
</button>
<button className="cart-btn" type="button">
    🛒 Cart
</button>
        </nav>
    );
}

export default Navbar;