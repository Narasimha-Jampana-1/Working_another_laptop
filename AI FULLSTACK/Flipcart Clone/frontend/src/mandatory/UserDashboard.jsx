// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Search, category & pagination state kosam React Hook
import { useState } from "react";

// 1.2 UserDashboard & Footer import
import "./UserDashboard.css";
import Footer from "../components/Footer";


// ==========================================
// 2. USER DASHBOARD COMPONENT
// ==========================================

// 2.1 UPDATED: Parent nunchi shared cart, wishlist & navigation callbacks receive chestundi
function UserDashboard({
    user,
    products,
    cartItems,
    wishlistIds,
    onAddToCart,
    onBuyNow,
    onToggleWishlist,
    onSelectProduct,
    onNavigate,
    onLogout
}) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Search input text store chestundi
    const [searchText, setSearchText] = useState("");

    // 3.2 Selected category filter store chestundi
    const [selectedCategory, setSelectedCategory] = useState("All");

    // 3.3 Action feedback banner message store chestundi
    const [statusMessage, setStatusMessage] = useState("");

    // 3.4 1000 products lag avvakunda page ki 24 chupinchadaniki count
    const [visibleCount, setVisibleCount] = useState(24);

    // 3.5 NEW: Price range filter & sort order
    const [priceRange, setPriceRange] = useState("all");
    const [sortBy, setSortBy] = useState("featured");


    // ==========================================
    // 4. DERIVED VALUES & FILTERING
    // ==========================================

    // 4.1 6 dataset categories + All
    const categories = ["All", "Electronics", "Fashion", "Home", "Books", "Beauty", "Sports"];

    // 4.2 Total cart quantity calculate chestundi
    const totalCartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

    // 4.3 Search & category prakaram products filter chestundi
    const normalizedSearch = searchText.trim().toLowerCase();
    const filteredProducts = products.filter((item) => {
        // 4.3.1 Category match check
        const matchesCategory =
            selectedCategory === "All" || item.category === selectedCategory;

        // 4.3.2 Product name or brand match check
        const matchesSearch =
            item.name.toLowerCase().includes(normalizedSearch) ||
            (item.brand && item.brand.toLowerCase().includes(normalizedSearch));

        // 4.3.2.1 NEW: Price range check
        const matchesPrice =
            priceRange === "all" ||
            (priceRange === "under500" && item.price < 500) ||
            (priceRange === "500to1500" && item.price >= 500 && item.price <= 1500) ||
            (priceRange === "above1500" && item.price > 1500);

        // 4.3.3 Both conditions true aithe return chestundi
        return matchesCategory && matchesSearch && matchesPrice;
    });

    // 4.3.4 NEW: Sort filtered products
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        return a.id - b.id;
    });

    // 4.4 Current visible slice of products
    const visibleProducts = sortedProducts.slice(0, visibleCount);


    // ==========================================
    // 5. EVENT HANDLERS
    // ==========================================

    // 5.1 UPDATED: Parent cart handler call chesi status banner chupistundi
    function handleAddClick(product) {
        const message = onAddToCart(product);
        if (message) setStatusMessage(message);
    }

    // 5.2 Category change chesthe visible count reset chestundi
    function handleCategoryChange(cat) {
        setSelectedCategory(cat);
        setVisibleCount(24);
    }

    // 5.3 UPDATED: Anni filters & pagination reset chestundi
    function handleResetFilters() {
        setSearchText("");
        setSelectedCategory("All");
        setPriceRange("all");
        setSortBy("featured");
        setVisibleCount(24);
    }


    // ==========================================
    // 6. JSX UI RENDER
    // ==========================================

    // 6.1 User Dashboard layout return chestundi
    return (
        <div className="ud-page">
            {/* 6.2 Top Shopping Navbar */}
            <header className="ud-navbar">
                <div className="ud-brand-wrap">
                    <span className="ud-logo">SNR COMMERS</span>
                    <button
                        type="button"
                        className="ud-user-tag"
                        onClick={() => onNavigate("profile")}
                        title="Open Profile"
                    >
                        Hi, {user?.name || "Customer"}
                    </button>
                </div>

                {/* 6.2.1 Search Bar */}
                <div className="ud-search-box">
                    <label htmlFor="ud-search" className="ud-sr-only">
                        Search products
                    </label>
                    <input
                        id="ud-search"
                        type="text"
                        className="ud-search-input"
                        placeholder="Search products or brands..."
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setVisibleCount(24);
                        }}
                    />
                    <button
                        type="button"
                        className="ud-search-btn"
                        onClick={() => setSearchText(searchText.trim())}
                    >
                        Search
                    </button>
                </div>

                {/* 6.2.2 UPDATED: Clickable Wishlist, Cart, Profile & Logout buttons */}
                <div className="ud-nav-actions">
                    <button
                        type="button"
                        className="ud-pill-badge"
                        onClick={() => onNavigate("wishlist")}
                    >
                        Wishlist ({wishlistIds.length})
                    </button>
                    <button
                        type="button"
                        className="ud-cart-badge"
                        onClick={() => onNavigate("cart")}
                    >
                        Cart ({totalCartCount})
                    </button>
                    <button
                        type="button"
                        className="ud-pill-badge"
                        onClick={() => onNavigate("profile")}
                    >
                        Profile
                    </button>
                    <button type="button" className="ud-logout-btn" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {/* 6.3 Category Filter Strip */}
            <nav className="ud-category-bar" aria-label="Product categories">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        className={`ud-cat-btn ${selectedCategory === cat ? "is-active" : ""}`}
                        onClick={() => handleCategoryChange(cat)}
                    >
                        {cat}
                    </button>
                ))}
            </nav>

            {/* 6.4 Main Dashboard Body */}
            <main className="ud-main">
                {/* 6.4.1 Hero Deals Banner */}
                <section className="ud-hero">
                    <div>
                        <p className="ud-hero-kicker">SNR COMMERS • 1000+ DEMO PRODUCTS</p>
                        <h1 className="ud-hero-title">Shop Smart, Save More</h1>
                        <p className="ud-hero-subtitle">
                            Explore curated mock products with images, ratings, and instant cart updates.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="ud-hero-btn"
                        onClick={handleResetFilters}
                    >
                        View All Offers
                    </button>
                </section>

                {/* 6.4.2 Status Notification Banner */}
                {statusMessage && (
                    <div className="ud-status-banner" role="status">
                        <span>{statusMessage}</span>
                        <button
                            type="button"
                            className="ud-status-close"
                            onClick={() => setStatusMessage("")}
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* 6.4.2.1 UPDATED: Results count, Price filter & Sort controls */}
                <div className="ud-toolbar">
                    <div className="ud-results-meta">
                        Showing <strong>{visibleProducts.length}</strong> of{" "}
                        <strong>{sortedProducts.length}</strong> products
                    </div>

                    <div className="ud-filter-controls">
                        <select
                            aria-label="Filter by price"
                            className="ud-select"
                            value={priceRange}
                            onChange={(e) => {
                                setPriceRange(e.target.value);
                                setVisibleCount(24);
                            }}
                        >
                            <option value="all">All Prices</option>
                            <option value="under500">Under ₹500</option>
                            <option value="500to1500">₹500 - ₹1500</option>
                            <option value="above1500">Above ₹1500</option>
                        </select>

                        <select
                            aria-label="Sort products"
                            className="ud-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="featured">Sort: Featured</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="rating">Top Rated</option>
                        </select>
                    </div>
                </div>

                {/* 6.4.3 Empty State OR Product Grid */}
                {filteredProducts.length === 0 ? (
                    <section className="ud-empty-state">
                        <h2>No products found</h2>
                        <p>Try a different search keyword or reset your category filter.</p>
                        <button
                            type="button"
                            className="ud-reset-btn"
                            onClick={handleResetFilters}
                        >
                            Reset Filters
                        </button>
                    </section>
                ) : (
                    <>
                        <section className="ud-product-grid" aria-label="Product list">
                            {visibleProducts.map((item) => {
                                // 6.4.3.1 Discount percentage calculate chestundi
                                const discount = item.originalPrice
                                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                                    : 0;
                                const isWishlisted = wishlistIds.includes(item.id);
                                const reviewTotal = item.reviewsCount ?? item.reviews?.length ?? 0;

                                return (
                                    <article key={item.id} className="ud-card">
                                        {/* 6.4.3.2 Product image (click to open details) & wishlist */}
                                        <div className="ud-card-thumb">
                                            <img
                                                src={item.image || "/images/electronics.svg"}
                                                alt={item.name}
                                                className="ud-card-img ud-clickable"
                                                loading="lazy"
                                                onClick={() => onSelectProduct(item)}
                                                onError={(e) => {
                                                    e.currentTarget.src = "/images/electronics.svg";
                                                }}
                                            />
                                            <button
                                                type="button"
                                                className={`ud-wish-btn ${isWishlisted ? "is-saved" : ""}`}
                                                onClick={() => onToggleWishlist(item.id)}
                                                aria-label={`Toggle wishlist for ${item.name}`}
                                            >
                                                {isWishlisted ? "♥" : "♡"}
                                            </button>
                                        </div>

                                        {/* 6.4.3.3 Product details */}
                                        <div className="ud-card-body">
                                            <h3
                                                className="ud-card-title ud-clickable"
                                                onClick={() => onSelectProduct(item)}
                                            >
                                                {item.name}
                                            </h3>
                                            <div className="ud-rating-row">
                                                <span className="ud-rating-pill">{item.rating} ★</span>
                                                <span className="ud-review-count">({reviewTotal})</span>
                                                <span className="ud-stock-text">
                                                    {item.stock > 0 ? `${item.stock} left` : "Out of stock"}
                                                </span>
                                            </div>

                                            {/* 6.4.3.4 Price & discount */}
                                            <div className="ud-price-row">
                                                <span className="ud-price">₹{item.price}</span>
                                                {item.originalPrice > item.price && (
                                                    <>
                                                        <span className="ud-original-price">₹{item.originalPrice}</span>
                                                        <span className="ud-discount">{discount}% off</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* 6.4.3.5 Action buttons */}
                                        <div className="ud-card-actions">
                                            <button
                                                type="button"
                                                className="ud-add-cart-btn"
                                                onClick={() => handleAddClick(item)}
                                                disabled={item.stock <= 0}
                                            >
                                                Add to Cart
                                            </button>
                                            <button
                                                type="button"
                                                className="ud-buy-now-btn"
                                                onClick={() => onBuyNow(item)}
                                                disabled={item.stock <= 0}
                                            >
                                                Buy Now
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        {/* 6.4.4 Load More button */}
                        {visibleCount < sortedProducts.length && (
                            <div className="ud-load-more-wrap">
                                <button
                                    type="button"
                                    className="ud-load-more-btn"
                                    onClick={() => setVisibleCount((prev) => prev + 24)}
                                >
                                    Load More Products ({sortedProducts.length - visibleCount} remaining)
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* 6.5 NEW: Store Footer */}
            <Footer onNavigate={onNavigate} />
        </div>
    );
}


// ==========================================
// 7. EXPORT
// ==========================================

// 7.1 App.jsx lo import cheyadaniki export chestundi
export default UserDashboard;
