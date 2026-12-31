function ProductCard({ product }) {

    return (
        <div className="product-card">

            {/* 1. Product Image */}
            <img
                src={product.thumbnail}
                alt={product.title}
            />

            {/* 2. Product Name */}
            <h3>{product.title}</h3>

            {/* 3. Product Price */}
            <p>Price: ${product.price}</p>

            {/* 4. Product Category */}
            <p>Category: {product.category}</p>

            {/* 5. Product Rating */}
            <p>⭐ {product.rating}</p>

            {/* FUTURE: Product Details functionality */}

            {/* FUTURE: Add to Cart functionality */}

        </div>
    );
}

export default ProductCard;