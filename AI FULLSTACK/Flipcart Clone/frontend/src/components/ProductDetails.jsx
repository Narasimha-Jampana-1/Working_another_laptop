// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Image gallery selection state kosam React Hook
import { useState } from "react";

// 1.2 ProductDetails styling import
import "./ProductDetails.css";


// ==========================================
// 2. PRODUCT DETAILS COMPONENT
// ==========================================

// 2.1 Selected product full details, gallery & reviews chupistundi
function ProductDetails({
    product,
    isWishlisted,
    onAddToCart,
    onBuyNow,
    onToggleWishlist,
    onBackToShop
}) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Image gallery active index
    const imagesList =
        product?.images && product.images.length > 0
            ? product.images
            : [product?.image || "/images/electronics.svg"];
    const [activeImgIndex, setActiveImgIndex] = useState(0);

    // 3.2 Cart feedback message
    const [feedback, setFeedback] = useState("");


    // ==========================================
    // 4. GUARD & DERIVED VALUES
    // ==========================================

    // 4.1 Product lekapothe empty fallback return chestundi
    if (!product) {
        return (
            <div className="pd-page">
                <p>Product not found.</p>
                <button type="button" onClick={onBackToShop}>
                    Back to Shop
                </button>
            </div>
        );
    }

    // 4.2 Discount percentage calculate chestundi
    const discount = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    // 4.3 Reviews list fallback
    const reviewsList = product.reviews || [];


    // ==========================================
    // 5. EVENT HANDLERS
    // ==========================================

    // 5.1 Cart add chesi feedback chupistundi
    function handleAddClick() {
        const msg = onAddToCart(product);
        if (msg) setFeedback(msg);
    }


    // ==========================================
    // 6. JSX UI RENDER
    // ==========================================

    // 6.1 Product details layout return chestundi
    return (
        <div className="pd-page">
            {/* 6.2 Top bar */}
            <header className="pd-topbar">
                <span className="pd-logo">SNR COMMERS</span>
                <button type="button" className="pd-back-btn" onClick={onBackToShop}>
                    ← Back to Products
                </button>
            </header>

            {/* 6.3 Main product section */}
            <main className="pd-main">
                <div className="pd-layout">
                    {/* 6.3.1 Left column: Image gallery & CTA buttons */}
                    <section className="pd-gallery-panel">
                        <div className="pd-main-img-box">
                            <img
                                src={imagesList[activeImgIndex] || "/images/electronics.svg"}
                                alt={product.name}
                                className="pd-main-img"
                                onError={(e) => {
                                    e.currentTarget.src = "/images/electronics.svg";
                                }}
                            />
                            <button
                                type="button"
                                className={`pd-wish-btn ${isWishlisted ? "is-saved" : ""}`}
                                onClick={() => onToggleWishlist(product.id)}
                                aria-label="Toggle wishlist"
                            >
                                {isWishlisted ? "♥" : "♡"}
                            </button>
                        </div>

                        {/* 6.3.1.1 Thumbnail strip */}
                        {imagesList.length > 1 && (
                            <div className="pd-thumb-row">
                                {imagesList.map((imgUrl, idx) => (
                                    <button
                                        key={imgUrl + idx}
                                        type="button"
                                        className={`pd-thumb-btn ${idx === activeImgIndex ? "is-active" : ""}`}
                                        onClick={() => setActiveImgIndex(idx)}
                                    >
                                        <img
                                            src={imgUrl}
                                            alt={`${product.name} view ${idx + 1}`}
                                            className="pd-thumb-img"
                                            onError={(e) => {
                                                e.currentTarget.src = "/images/electronics.svg";
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* 6.3.1.2 Add to Cart & Buy Now buttons */}
                        <div className="pd-cta-row">
                            <button
                                type="button"
                                className="pd-cart-btn"
                                onClick={handleAddClick}
                                disabled={product.stock <= 0}
                            >
                                Add to Cart
                            </button>
                            <button
                                type="button"
                                className="pd-buy-btn"
                                onClick={() => onBuyNow(product)}
                                disabled={product.stock <= 0}
                            >
                                Buy Now
                            </button>
                        </div>

                        {feedback && <p className="pd-feedback">{feedback}</p>}
                    </section>

                    {/* 6.3.2 Right column: Details, specs & reviews */}
                    <section className="pd-info-panel">
                        <span className="pd-brand-tag">
                            {product.brand || "SNR Brand"} • {product.category}
                        </span>
                        <h1 className="pd-title">{product.name}</h1>

                        <div className="pd-rating-row">
                            <span className="pd-rating-pill">{product.rating} ★</span>
                            <span className="pd-muted">
                                {product.reviewsCount ?? reviewsList.length} Ratings &amp; Reviews
                            </span>
                            <span className={`pd-stock ${product.stock <= 0 ? "is-out" : ""}`}>
                                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
                            </span>
                        </div>

                        <div className="pd-price-row">
                            <span className="pd-price">₹{product.price}</span>
                            {product.originalPrice > product.price && (
                                <>
                                    <span className="pd-orig-price">₹{product.originalPrice}</span>
                                    <span className="pd-discount">{discount}% off</span>
                                </>
                            )}
                        </div>

                        <p className="pd-desc">{product.description}</p>

                        {/* 6.3.2.1 Highlights & policies */}
                        <div className="pd-specs-box">
                            <div className="pd-spec-row">
                                <span>Warranty</span>
                                <strong>{product.warranty || "1 Year Demo Warranty"}</strong>
                            </div>
                            <div className="pd-spec-row">
                                <span>Delivery</span>
                                <strong>{product.shippingInformation || "2-3 Business Days"}</strong>
                            </div>
                            <div className="pd-spec-row">
                                <span>Returns</span>
                                <strong>{product.returnPolicy || "7 Days Demo Return"}</strong>
                            </div>
                        </div>

                        {/* 6.3.2.2 Customer Reviews */}
                        <div className="pd-reviews-box">
                            <h2 className="pd-reviews-title">Customer Reviews (Demo)</h2>
                            {reviewsList.length === 0 ? (
                                <p className="pd-muted">No reviews available for this product yet.</p>
                            ) : (
                                <div className="pd-reviews-list">
                                    {reviewsList.map((rev, idx) => (
                                        <article key={rev.id || idx} className="pd-review-card">
                                            <div className="pd-review-head">
                                                <span className="pd-rating-pill">{rev.rating} ★</span>
                                                <strong>{rev.reviewerName || rev.author || "Demo User"}</strong>
                                            </div>
                                            <p className="pd-review-text">{rev.comment}</p>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}


// ==========================================
// 7. EXPORT
// ==========================================

// 7.1 App.jsx lo render cheyadaniki export chestundi
export default ProductDetails;
