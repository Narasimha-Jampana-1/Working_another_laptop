// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Wishlist styling import
import "./Wishlist.css";


// ==========================================
// 2. WISHLIST COMPONENT
// ==========================================

// 2.1 Saved wishlist products chupistundi
function Wishlist({
    wishlistProducts,
    onMoveToCart,
    onRemoveFromWishlist,
    onBackToShop
}) {

    // ==========================================
    // 3. JSX UI RENDER
    // ==========================================

    // 3.1 Wishlist page layout return chestundi
    return (
        <div className="wl-page">
            {/* 3.2 Top bar */}
            <header className="wl-topbar">
                <span className="wl-logo">SNR COMMERS • WISHLIST</span>
                <button type="button" className="wl-back-btn" onClick={onBackToShop}>
                    ← Back to Shop
                </button>
            </header>

            {/* 3.3 Main content */}
            <main className="wl-main">
                <h1 className="wl-heading">My Wishlist ({wishlistProducts.length})</h1>

                {/* 3.3.1 Empty wishlist state */}
                {wishlistProducts.length === 0 ? (
                    <section className="wl-empty">
                        <h2>No saved items yet</h2>
                        <p>Tap the heart icon on any product to save it for later.</p>
                        <button type="button" className="wl-yellow-btn" onClick={onBackToShop}>
                            Explore Products
                        </button>
                    </section>
                ) : (
                    /* 3.3.2 Saved products grid */
                    <section className="wl-grid" aria-label="Wishlist items">
                        {wishlistProducts.map((item) => (
                            <article key={item.id} className="wl-card">
                                <img
                                    src={item.image || "/images/electronics.svg"}
                                    alt={item.name}
                                    className="wl-card-img"
                                    onError={(e) => {
                                        e.currentTarget.src = "/images/electronics.svg";
                                    }}
                                />
                                <h3 className="wl-card-title">{item.name}</h3>
                                <p className="wl-card-price">₹{item.price}</p>
                                <div className="wl-card-actions">
                                    <button
                                        type="button"
                                        className="wl-yellow-btn"
                                        onClick={() => onMoveToCart(item)}
                                        disabled={item.stock <= 0}
                                    >
                                        {item.stock > 0 ? "Move to Cart" : "Out of Stock"}
                                    </button>
                                    <button
                                        type="button"
                                        className="wl-remove-btn"
                                        onClick={() => onRemoveFromWishlist(item.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </main>
        </div>
    );
}


// ==========================================
// 4. EXPORT
// ==========================================

// 4.1 App.jsx lo render cheyadaniki export chestundi
export default Wishlist;
