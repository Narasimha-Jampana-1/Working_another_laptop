// Import ProductCard Component
import ProductCard from "./ProductCard";

function ProductList({ products }) {

    return (
        <div className="product-list">

            {/* Display all products */}
            {products.map(product => (
                <ProductCard
                    key={product.id}
                    product={product}
                />
            ))}

        </div>
    );
}

export default ProductList;