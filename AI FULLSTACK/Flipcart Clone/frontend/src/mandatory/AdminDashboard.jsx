// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Form & feedback state kosam React Hook
import { useState } from "react";

// 1.2 AdminDashboard styling import
import "./AdminDashboard.css";


// ==========================================
// 2. ADMIN DASHBOARD COMPONENT
// ==========================================

// 2.1 Parent nunchi admin user, products & CRUD callbacks receive chestundi
function AdminDashboard({ user, products, onAddProduct, onDeleteProduct, onLogout }) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 New product name
    const [name, setName] = useState("");

    // 3.2 New product category
    const [category, setCategory] = useState("Electronics");

    // 3.3 New product price
    const [price, setPrice] = useState("");

    // 3.4 New product stock quantity
    const [stock, setStock] = useState("");

    // 3.5 Validation error message
    const [errorMessage, setErrorMessage] = useState("");

    // 3.6 Action success message
    const [successMessage, setSuccessMessage] = useState("");


    // ==========================================
    // 4. DERIVED METRICS
    // ==========================================

    // 4.1 Total products count
    const totalProducts = products.length;

    // 4.2 Low stock products count (5 or less)
    const lowStockCount = products.filter((item) => item.stock <= 5).length;

    // 4.3 Total inventory units count
    const totalUnits = products.reduce((sum, item) => sum + item.stock, 0);


    // ==========================================
    // 5. FORM VALIDATION & HANDLERS
    // ==========================================

    // 5.1 New product form submit handle chestundi
    function handleCreateProduct(event) {
        // 5.1.1 Page reload stop chestundi
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        // 5.1.2 Required fields & positive number checks
        const trimmedName = name.trim();
        const numericPrice = Number(price);
        const numericStock = Number(stock);

        if (!trimmedName) {
            setErrorMessage("Please enter a product name.");
            return;
        }
        if (Number.isNaN(numericPrice) || numericPrice <= 0) {
            setErrorMessage("Price must be greater than 0.");
            return;
        }
        if (Number.isNaN(numericStock) || numericStock < 0) {
            setErrorMessage("Stock cannot be negative.");
            return;
        }

        // 5.1.3 UPDATED: New product object with local SVG image & mock review
        const imgKey = category.toLowerCase();
        const newProduct = {
            id: Date.now(),
            name: trimmedName,
            category,
            brand: "SNR Custom",
            price: numericPrice,
            originalPrice: Math.round(numericPrice * 1.25),
            rating: 4.5,
            reviewsCount: 1,
            reviews: [],
            stock: numericStock,
            image: `/images/${imgKey}.svg`,
            images: [`/images/${imgKey}.svg`]
        };

        onAddProduct(newProduct);

        // 5.1.4 Form reset chesi success chupistundi
        setName("");
        setPrice("");
        setStock("");
        setSuccessMessage(`Product "${trimmedName}" added successfully.`);
    }

    // 5.2 Destructive delete action confirm chesi execute chestundi
    function handleConfirmDelete(product) {
        const isConfirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );
        if (!isConfirmed) return;

        onDeleteProduct(product.id);
        setSuccessMessage(`Deleted "${product.name}".`);
    }


    // ==========================================
    // 6. JSX UI RENDER
    // ==========================================

    // 6.1 Admin Dashboard layout return chestundi
    return (
        <div className="ad-page">
            {/* 6.2 Admin Top Navbar */}
            <header className="ad-navbar">
                <div className="ad-brand-wrap">
                    <span className="ad-logo">SNR COMMERS</span>
                    <span className="ad-role-pill">ADMIN PANEL</span>
                </div>
                <div className="ad-nav-right">
                    <span className="ad-admin-name">{user?.email || "admin@snrcommers.com"}</span>
                    <button type="button" className="ad-logout-btn" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {/* 6.3 Main Admin Workspace */}
            <main className="ad-main">
                {/* 6.3.1 Summary Metric Cards */}
                <section className="ad-stats-grid" aria-label="Inventory summary">
                    <article className="ad-stat-card">
                        <span className="ad-stat-label">Total Products</span>
                        <strong className="ad-stat-value">{totalProducts}</strong>
                    </article>
                    <article className="ad-stat-card">
                        <span className="ad-stat-label">Total Stock Units</span>
                        <strong className="ad-stat-value">{totalUnits}</strong>
                    </article>
                    <article className="ad-stat-card">
                        <span className="ad-stat-label">Low Stock Alerts</span>
                        <strong className="ad-stat-value is-warn">{lowStockCount}</strong>
                    </article>
                </section>

                {/* 6.3.2 Add Product Form Card */}
                <section className="ad-panel" aria-labelledby="ad-add-title">
                    <h2 id="ad-add-title" className="ad-panel-title">Add New Product</h2>

                    {errorMessage && (
                        <div className="ad-alert is-error" role="alert">
                            {errorMessage}
                        </div>
                    )}
                    {successMessage && (
                        <div className="ad-alert is-success" role="status">
                            {successMessage}
                        </div>
                    )}

                    <form className="ad-form-grid" onSubmit={handleCreateProduct} noValidate>
                        {/* 6.3.2.1 Product Name */}
                        <div className="ad-field">
                            <label htmlFor="ad-name" className="ad-label">Product Name</label>
                            <input
                                id="ad-name"
                                type="text"
                                className="ad-input"
                                placeholder="e.g. Bluetooth Speaker"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        {/* 6.3.2.2 Category */}
                        <div className="ad-field">
                            <label htmlFor="ad-category" className="ad-label">Category</label>
                            <select
                                id="ad-category"
                                className="ad-input"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="Electronics">Electronics</option>
                                <option value="Fashion">Fashion</option>
                                <option value="Home">Home</option>
                                <option value="Books">Books</option>
                                <option value="Beauty">Beauty</option>
                                <option value="Sports">Sports</option>
                            </select>
                        </div>

                        {/* 6.3.2.3 Price */}
                        <div className="ad-field">
                            <label htmlFor="ad-price" className="ad-label">Price (₹)</label>
                            <input
                                id="ad-price"
                                type="number"
                                min="1"
                                className="ad-input"
                                placeholder="1499"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                        {/* 6.3.2.4 Stock */}
                        <div className="ad-field">
                            <label htmlFor="ad-stock" className="ad-label">Stock</label>
                            <input
                                id="ad-stock"
                                type="number"
                                min="0"
                                className="ad-input"
                                placeholder="10"
                                value={stock}
                                onChange={(e) => setStock(e.target.value)}
                                required
                            />
                        </div>

                        {/* 6.3.2.5 Yellow Add Product button */}
                        <div className="ad-form-action">
                            <button type="submit" className="ad-add-btn">
                                + Add Product
                            </button>
                        </div>
                    </form>
                </section>

                {/* 6.3.3 UPDATED: Product Inventory Table (first 50 shown for fast render) */}
                <section className="ad-panel" aria-labelledby="ad-list-title">
                    <h2 id="ad-list-title" className="ad-panel-title">
                        Product Inventory (Showing {Math.min(products.length, 50)} of {products.length})
                    </h2>

                    {products.length === 0 ? (
                        <p className="ad-empty">No products in inventory yet.</p>
                    ) : (
                        <div className="ad-table-wrap">
                            <table className="ad-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.slice(0, 50).map((item) => (
                                        <tr key={item.id}>
                                            <td className="ad-cell-strong">{item.name}</td>
                                            <td>{item.category}</td>
                                            <td>₹{item.price}</td>
                                            <td>
                                                <span className={`ad-stock-pill ${item.stock <= 5 ? "is-low" : ""}`}>
                                                    {item.stock}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="ad-delete-btn"
                                                    onClick={() => handleConfirmDelete(item)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}


// ==========================================
// 7. EXPORT
// ==========================================

// 7.1 App.jsx lo import cheyadaniki export chestundi
export default AdminDashboard;
