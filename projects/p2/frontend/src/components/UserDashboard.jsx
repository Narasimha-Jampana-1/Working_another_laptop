// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 State management kosam React Hook
import { useState } from "react";

// 1.2 User Dashboard styling
import "./UserDashboard.css";


// ==========================================
// 2. USER DASHBOARD COMPONENT
// ==========================================

// 2.1 App.jsx nunchi required data and functions receive chestundi
function UserDashboard({
    user,
    products,
    cart,
    onAddToCart,
    onLogout,

    // 2.1.1 NEW: Product details navigation function
    onViewDetails
}) {


    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Search input value store chestundi
    const [search, setSearch] = useState("");

    // 3.2 Selected category store chestundi
    const [category, setCategory] = useState("All");

    // 3.3 Cart and Profile preview control chestundi
    const [activePanel, setActivePanel] = useState(null);


    // ==========================================
    // 4. CATEGORY MANAGEMENT
    // ==========================================

    // 4.1 Products nunchi unique categories generate chestundi
    const categories = [
        "All",
        ...new Set(products.map(item => item.category))
    ];


    // ==========================================
    // 5. SEARCH AND FILTER
    // ==========================================

    // 5.1 Search text lowercase loki convert chestundi
    const searchText = search.trim().toLowerCase();


    // 5.2 Search and category batti products filter chestundi
    const filteredProducts = products.filter(item => {

        // 5.2.1 Product name or category search
        const matchesSearch =
            item.name.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        // 5.2.2 Selected category checking
        const matchesCategory =
            category === "All" ||
            item.category === category;

        // 5.2.3 Both conditions match avvali
        return matchesSearch && matchesCategory;
    });


    // ==========================================
    // 6. CART CALCULATIONS
    // ==========================================

    // 6.1 Cart lo unna total quantity calculate chestundi
    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );


    // ==========================================
    // 7. PANEL MANAGEMENT
    // ==========================================

    // 7.1 Cart or Profile panel open and close chestundi
    function togglePanel(panelName) {

        setActivePanel(prev =>
            prev === panelName ? null : panelName
        );
    }


    // ==========================================
    // 8. USER INTERFACE
    // ==========================================

    return (

        // 8.1 Complete User Dashboard container
        <div className="ud-page">


            {/* ==========================================
                9. NAVBAR
            ========================================== */}

            {/* 9.1 Main navigation bar */}
            <header className="ud-navbar">

                {/* 9.2 Company name */}
                <h1 className="ud-logo">
                    SNR COMMERS
                </h1>


                {/* 9.3 Dynamic search input */}
                <input
                    className="ud-search"
                    type="search"
                    placeholder="Search products..."
                    aria-label="Search products"
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />


                {/* 9.4 Account and cart buttons */}
                <div className="ud-nav-actions">

                    {/* 9.4.1 Cart button and quantity */}
                    <button
                        type="button"
                        className="ud-cart-button"
                        onClick={() => togglePanel("cart")}
                    >
                        🛒 Cart ({cartCount})
                    </button>


                    {/* 9.4.2 Profile button */}
                    <button
                        type="button"
                        className="ud-profile-button"
                        onClick={() => togglePanel("profile")}
                    >
                        Profile
                    </button>


                    {/* 9.4.3 Logout button */}
                    <button
                        type="button"
                        className="ud-logout-button"
                        onClick={onLogout}
                    >
                        Logout
                    </button>

                </div>

            </header>


            {/* ==========================================
                10. CART AND PROFILE PREVIEW
            ========================================== */}

            {/* 10.1 Profile preview */}
            {activePanel === "profile" && (

                <section className="ud-quick-panel">

                    {/* 10.1.1 Account information */}
                    <h3>My Account</h3>

                    <p>{user.email}</p>

                    <p>Account Type: Customer</p>


                    {/* 10.1.2 Close profile */}
                    <button
                        type="button"
                        className="ud-close-button"
                        onClick={() => setActivePanel(null)}
                    >
                        Close
                    </button>

                </section>
            )}


            {/* 10.2 Cart preview */}
            {activePanel === "cart" && (

                <section className="ud-quick-panel">

                    <h3>My Cart ({cartCount})</h3>


                    {/* 10.2.1 Empty Cart checking */}
                    {cart.length === 0 ? (

                        <p>Your cart is empty.</p>

                    ) : (

                        // 10.2.2 Cart products display
                        cart.map(cartItem => {

                            // 10.2.3 Original product find chestundi
                            const product = products.find(
                                item =>
                                    item.id === cartItem.productId
                            );


                            // 10.2.4 Product available lekapothe skip
                            if (!product) return null;


                            // 10.2.5 Cart item information
                            return (

                                <div
                                    className="ud-cart-item"
                                    key={cartItem.productId}
                                >

                                    <span>{product.name}</span>

                                    <span>
                                        Quantity: {cartItem.quantity}
                                    </span>

                                    <strong>
                                        ₹{product.price * cartItem.quantity}
                                    </strong>

                                </div>
                            );
                        })
                    )}


                    {/* 10.2.6 Close cart preview */}
                    <button
                        type="button"
                        className="ud-close-button"
                        onClick={() => setActivePanel(null)}
                    >
                        Close
                    </button>

                </section>
            )}


            {/* ==========================================
                11. CATEGORY NAVIGATION
            ========================================== */}

            <nav
                className="ud-categories"
                aria-label="Product categories"
            >

                {/* 11.1 Available categories display */}
                {categories.map(item => (

                    <button
                        type="button"
                        key={item}
                        className={
                            category === item
                                ? "ud-category active-category"
                                : "ud-category"
                        }
                        onClick={() => setCategory(item)}
                        aria-pressed={category === item}
                    >
                        {item}
                    </button>

                ))}

            </nav>


            {/* ==========================================
                12. MAIN DASHBOARD
            ========================================== */}

            <main className="ud-main">

                {/* 12.1 Shopping banner */}
                <section className="ud-banner">

                    <div>

                        {/* 12.1.1 Banner heading */}
                        <h2>Welcome to SNR Commers</h2>


                        {/* 12.1.2 Banner description */}
                        <p>
                            Discover products for your everyday needs.
                        </p>


                        {/* 12.1.3 Reset all product filters */}
                        <button
                            type="button"
                            className="ud-shop-button"
                            onClick={() => {

                                setCategory("All");

                                setSearch("");

                                document
                                    .getElementById("ud-products")
                                    ?.scrollIntoView({
                                        behavior: "smooth"
                                    });
                            }}
                        >
                            Shop Now
                        </button>

                    </div>


                    {/* 12.1.4 Banner shopping icon */}
                    <div
                        className="ud-banner-icon"
                        aria-hidden="true"
                    >
                        🛍️
                    </div>

                </section>


                {/* ==========================================
                    13. PRODUCT LIST
                ========================================== */}

                <section id="ud-products">

                    {/* 13.1 Product section heading */}
                    <div className="ud-section-heading">

                        <h2>
                            {category === "All"
                                ? "All Products"
                                : category}
                        </h2>

                        <p>
                            {filteredProducts.length} Products
                        </p>

                    </div>


                    {/* 13.2 Empty search results handling */}
                    {filteredProducts.length === 0 ? (

                        <div className="ud-empty">

                            <h3>No products found.</h3>

                            <p>
                                Try another search or category.
                            </p>


                            {/* 13.2.1 Reset filters */}
                            <button
                                className="ud-shop-button"
                                onClick={() => {
                                    setSearch("");
                                    setCategory("All");
                                }}
                            >
                                Clear Filters
                            </button>

                        </div>

                    ) : (

                        // 13.3 Compact product grid
                        <div className="ud-compact-grid">

                            {/* 13.4 Products array looping */}
                            {filteredProducts.map(item => {

                                // 13.4.1 Current cart quantity
                                const inCart = cart.find(
                                    cartItem =>
                                        cartItem.productId === item.id
                                )?.quantity || 0;


                                // 13.4.2 Stock limit checking
                                const isUnavailable =
                                    item.quantity <= inCart;


                                return (

                                    <article
                                        className="ud-compact-card"
                                        key={item.id}
                                    >

                                        {/* 13.4.3 Product image */}
                                        <div className="ud-compact-image">

                                            {item.image ? (

                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    loading="lazy"
                                                />

                                            ) : (

                                                <span>No Image</span>
                                            )}

                                        </div>


                                        {/* 13.4.4 Product information */}
                                        <div className="ud-compact-info">

                                            {/* 13.4.5 Product category */}
                                            <p className="ud-compact-category">

                                                {item.category}

                                            </p>


                                            {/* 13.4.6 Product name */}
                                            <h3 title={item.name}>

                                                {item.name}

                                            </h3>


                                            {/* 13.4.7 Product rating */}
                                            <div className="ud-compact-rating-row">

                                                {item.rating != null && (

                                                    <span className="ud-compact-rating">

                                                        {item.rating} ★

                                                    </span>
                                                )}


                                                {/* 13.4.7.1 Reviews count */}
                                                <span className="ud-compact-reviews">

                                                    ({item.reviews?.length || 0})

                                                </span>

                                            </div>


                                            {/* 13.4.8 Product price */}
                                            <h2 className="ud-compact-price">

                                                ₹{Number(item.price).toLocaleString("en-IN")}

                                            </h2>


                                            {/* 13.4.9 Stock status */}
                                            <p
                                                className={
                                                    item.quantity > 0
                                                        ? "ud-compact-stock"
                                                        : "ud-compact-no-stock"
                                                }
                                            >

                                                {item.quantity > 0
                                                    ? "In Stock"
                                                    : "Out of Stock"}

                                            </p>


                                            {/* 13.4.10 Cart quantity information */}
                                            <p className="ud-compact-cart-count">

                                                {inCart > 0
                                                    ? `✓ In Cart: ${inCart}`
                                                    : ""}

                                            </p>


                                            {/* 13.4.11 Add to Cart button */}
                                            <button
                                                type="button"
                                                className="ud-compact-add"
                                                disabled={isUnavailable}
                                                onClick={() =>
                                                    onAddToCart(item)
                                                }
                                            >

                                                {item.quantity <= 0
                                                    ? "Out of Stock"
                                                    : isUnavailable
                                                        ? "Stock Limit Reached"
                                                        : "Add to Cart"}

                                            </button>


                                            {/* 13.4.12 NEW: Product details page open chestundi */}
                                            <button
                                                type="button"
                                                className="ud-view-details"
                                                onClick={() =>
                                                    onViewDetails(item.id)
                                                }
                                            >
                                                View Details
                                            </button>

                                        </div>

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </section>

            </main>


            {/* ==========================================
                14. FOOTER
            ========================================== */}

            <footer className="ud-footer">

                {/* 14.1 Company information */}
                <h3>SNR COMMERS</h3>


                {/* 14.2 Copyright information */}
                <p>
                    © {new Date().getFullYear()} SNR Commers
                </p>

            </footer>

        </div>
    );
}


// ==========================================
// 15. EXPORT COMPONENT
// ==========================================

// 15.1 App.jsx lo access cheyadaniki export
export default UserDashboard;