// ==========================================
// 1. IMPORTS
// ==========================================

import { useState } from "react";
import "./ProductDetails.css";


// ==========================================
// 2. PRODUCT DETAILS COMPONENT
// ==========================================

function ProductDetails({
    product,
    cart,
    onAddToCart,
    onBack
}) {

    // 2.1 Selected product image
    const [selectedImage, setSelectedImage] = useState(0);

    // 2.2 Product images
    const images = product.images?.length
        ? product.images
        : product.image ? [product.image] : [];

    // 2.3 Customer reviews
    const reviews = product.reviews || [];

    // 2.4 Cart quantity
    const inCart = cart.find(
        item => item.productId === product.id
    )?.quantity || 0;


    // ==========================================
    // 3. PRODUCT DETAILS UI
    // ==========================================

    return (

        <div className="pd-page">

            {/* 3.1 Navigation bar */}
            <header className="pd-navbar">

                <h2>SNR Commers</h2>

                <button onClick={onBack}>
                    ← Back to Products
                </button>

            </header>


            {/* 3.2 Product details container */}
            <main className="pd-container">

                <section className="pd-product">

                    {/* 3.3 Image gallery */}
                    <div className="pd-gallery">

                        {/* 3.3.1 Main image */}
                        <div className="pd-main-image">

                            {images.length > 0 ? (

                                <img
                                    src={images[selectedImage]}
                                    alt={product.name}
                                />

                            ) : (

                                <p>No Image Available</p>
                            )}

                        </div>


                        {/* 3.3.2 Thumbnail images */}
                        <div className="pd-thumbnails">

                            {images.map((image, index) => (

                                <button
                                    key={index}
                                    className={
                                        selectedImage === index
                                            ? "pd-thumbnail pd-active"
                                            : "pd-thumbnail"
                                    }
                                    onClick={() =>
                                        setSelectedImage(index)
                                    }
                                >
                                    <img
                                        src={image}
                                        alt={`Product view ${index + 1}`}
                                    />
                                </button>

                            ))}

                        </div>

                    </div>


                    {/* 3.4 Product information */}
                    <div className="pd-information">

                        {/* 3.4.1 Category */}
                        <p className="pd-category">
                            {product.category}
                        </p>

                        {/* 3.4.2 Product name */}
                        <h1>{product.name}</h1>

                        {/* 3.4.3 Brand */}
                        <p>
                            Brand: {product.brand || "Not specified"}
                        </p>

                        {/* 3.4.4 Rating */}
                        <span className="pd-rating">

                            {product.rating ?? "N/A"} ★

                        </span>

                        {/* 3.4.5 Price */}
                        <h2 className="pd-price">
                            ₹{Number(product.price).toFixed(2)}
                        </h2>

                        {/* 3.4.6 Description */}
                        <p className="pd-description">
                            {product.description}
                        </p>

                        {/* 3.4.7 Stock information */}
                        <p className={
                            product.quantity > 0
                                ? "pd-stock"
                                : "pd-no-stock"
                        }>
                            {product.quantity > 0
                                ? `${product.quantity} In Stock`
                                : "Out of Stock"}
                        </p>

                        {/* 3.4.8 Cart quantity */}
                        {inCart > 0 && (
                            <p>✓ In Cart: {inCart}</p>
                        )}

                        {/* 3.4.9 Add to Cart */}
                        <button
                            className="pd-add-cart"
                            disabled={inCart >= product.quantity}
                            onClick={() => onAddToCart(product)}
                        >
                            {product.quantity <= 0
                                ? "Out of Stock"
                                : inCart >= product.quantity
                                    ? "Stock Limit Reached"
                                    : "Add to Cart"}
                        </button>

                    </div>

                </section>


                {/* 3.5 Additional information */}
                <section className="pd-section">

                    <h2>Product Information</h2>

                    <p>
                        Warranty: {product.warrantyInformation
                            || "Not specified"}
                    </p>

                    <p>
                        Shipping: {product.shippingInformation
                            || "Not specified"}
                    </p>

                    <p>
                        Return Policy: {product.returnPolicy
                            || "Not specified"}
                    </p>

                </section>


                {/* 3.6 Customer reviews */}
                <section className="pd-section">

                    <h2>Customer Reviews ({reviews.length})</h2>

                    {/* 3.6.1 Empty reviews */}
                    {reviews.length === 0 && (
                        <p>No reviews available.</p>
                    )}

                    {/* 3.6.2 Reviews rendering */}
                    {reviews.map((review, index) => (

                        <article
                            className="pd-review"
                            key={index}
                        >

                            <h3>
                                {review.reviewerName || "Customer"}
                            </h3>

                            <span className="pd-rating">
                                {review.rating ?? "N/A"} ★
                            </span>

                            <p>{review.comment}</p>

                            {review.date && (
                                <small>
                                    {new Date(review.date)
                                        .toLocaleDateString("en-IN")}
                                </small>
                            )}

                        </article>

                    ))}

                </section>

            </main>

        </div>
    );
}


// ==========================================
// 4. EXPORT COMPONENT
// ==========================================

export default ProductDetails;