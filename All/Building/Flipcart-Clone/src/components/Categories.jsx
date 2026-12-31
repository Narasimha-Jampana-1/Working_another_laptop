function Categories({ products, selectedCategory, setSelectedCategory }) {

    // 1. Extract unique categories
    const categories = [
        "All",
        ...new Set(products.map(product => product.category))
    ];

    // 2. Display category buttons
    return (
        <div className="categories">

            {categories.map(category => (
                <button
                    key={category}
                    type="button"

                    // Highlight selected category
                    className={`category-btn ${
                        selectedCategory === category ? "active" : ""
                    }`}

                    // Update selected category on click
                    onClick={() => setSelectedCategory(category)}

                >
                    {category}
                </button>
            ))}

        </div>
    );
}

export default Categories;