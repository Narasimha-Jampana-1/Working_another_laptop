// ==========================================
// 1. IMPORTS
// ==========================================

import { useState } from "react";
import "./Admin.css";


// ==========================================
// 2. EMPTY PRODUCT OBJECT
// ==========================================

const emptyProduct = {
    name: "",
    category: "",
    price: "",
    quantity: "",
    description: "",
    image: ""
};


// ==========================================
// 3. ADMIN COMPONENT
// ==========================================

function Admin({ products, setProducts, onLogout }) {

    // 3.1 Product form state

    const [product, setProduct] = useState(emptyProduct);

    // 3.2 Search state

    const [search, setSearch] = useState("");

    // 3.3 Editing product ID

    const [editId, setEditId] = useState(null);

    // 3.4 Message state

    const [message, setMessage] = useState("");

    // 3.5 File input reset

    const [fileKey, setFileKey] = useState(0);


    // ==========================================
    // 4. INPUT HANDLING
    // ==========================================

    function handleChange(e) {

        const { name, value } = e.target;

        setProduct(prev => ({
            ...prev,
            [name]: value
        }));
    }


    // ==========================================
    // 5. IMAGE UPLOAD
    // ==========================================

    function handleImage(e) {

        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            setMessage("Please select an image.");

            return;
        }

        if (file.size > 2 * 1024 * 1024) {

            setMessage("Image must be below 2 MB.");

            return;
        }

        const reader = new FileReader();

        reader.onload = () => {

            setProduct(prev => ({
                ...prev,
                image: reader.result
            }));

            setMessage("");
        };

        reader.onerror = () => {
            setMessage("Unable to read image.");
        };

        reader.readAsDataURL(file);
    }


    // ==========================================
    // 6. RESET FORM
    // ==========================================

    function resetForm() {

        setProduct(emptyProduct);
        setEditId(null);
        setFileKey(prev => prev + 1);
    }


    // ==========================================
    // 7. ADD AND UPDATE PRODUCT
    // ==========================================

    function handleSubmit(e) {

        e.preventDefault();

        if (
            !product.name.trim() ||
            !product.category.trim() ||
            product.price === "" ||
            product.quantity === "" ||
            !product.description.trim() ||
            !product.image
        ) {

            setMessage("Please fill all product details.");

            return;
        }

        if (
            Number(product.price) <= 0 ||
            Number(product.quantity) < 0 ||
            !Number.isInteger(Number(product.quantity))
        ) {

            setMessage("Enter a valid price and quantity.");

            return;
        }


        const productData = {

            ...product,

            name: product.name.trim(),

            category: product.category.trim(),

            price: Number(product.price),

            quantity: Number(product.quantity)
        };


        // Update existing product

        if (editId !== null) {

            setProducts(prev =>
                prev.map(item =>
                    item.id === editId
                        ? {
                            ...item,
                            ...productData,
                            id: editId
                        }
                        : item
                )
            );

            setMessage("Product updated successfully.");

        } else {

            // Add new product

            const newProduct = {

                ...productData,

                id: crypto.randomUUID()
            };

            setProducts(prev => [
                ...prev,
                newProduct
            ]);

            setMessage("Product added successfully.");
        }

        resetForm();
    }


    // ==========================================
    // 8. EDIT PRODUCT
    // ==========================================

    function editProduct(item) {

        setProduct({ ...item });

        setEditId(item.id);

        setMessage("");

        setFileKey(prev => prev + 1);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    // ==========================================
    // 9. DELETE PRODUCT
    // ==========================================

    function deleteProduct(id) {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        setProducts(prev =>
            prev.filter(item => item.id !== id)
        );

        if (editId === id) {
            resetForm();
        }

        setMessage("Product deleted successfully.");
    }


    // ==========================================
    // 10. DYNAMIC SEARCH
    // ==========================================

    const filteredProducts = products.filter(item =>

        item.name.toLowerCase().includes(
            search.trim().toLowerCase()
        ) ||

        item.category.toLowerCase().includes(
            search.trim().toLowerCase()
        )
    );


    // ==========================================
    // 11. DASHBOARD CALCULATIONS
    // ==========================================

    const totalProducts = products.length;

    const availableProducts = products.filter(
        item => item.quantity > 0
    ).length;

    const outOfStock = products.filter(
        item => item.quantity === 0
    ).length;


    // ==========================================
    // 12. ADMIN USER INTERFACE
    // ==========================================

    return (

        <div className="admin-page">

            {/* 12.1 Navbar */}

            <header className="admin-navbar">

                <h1>SNR COMMERS</h1>

                <div className="admin-nav-actions">

                    <span>Admin</span>

                    <button
                        className="admin-logout"
                        onClick={onLogout}
                    >
                        Logout
                    </button>

                </div>

            </header>


            <main className="admin-container">

                <h2 className="admin-title">
                    Admin Dashboard
                </h2>


                {/* 12.2 Dashboard Cards */}

                <div className="admin-stats">

                    <div className="stat-card">

                        <p>Total Products</p>

                        <h2>{totalProducts}</h2>

                    </div>

                    <div className="stat-card">

                        <p>Available Products</p>

                        <h2>{availableProducts}</h2>

                    </div>

                    <div className="stat-card">

                        <p>Out of Stock</p>

                        <h2>{outOfStock}</h2>

                    </div>

                </div>


                {/* 12.3 Search Bar */}

                <input
                    type="search"
                    className="admin-search-input"
                    placeholder="Search products or categories..."
                    aria-label="Search products"
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />


                {/* 12.4 Product Form */}

                <section className="admin-form-section">

                    <h2>
                        {editId !== null
                            ? "Update Product"
                            : "Add Product"}
                    </h2>

                    <form
                        className="admin-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="admin-field">

                            <label htmlFor="name">
                                Product Name
                            </label>

                            <input
                                id="name"
                                type="text"
                                name="name"
                                placeholder="Enter product name"
                                value={product.name}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="admin-field">

                            <label htmlFor="category">
                                Category
                            </label>

                            <input
                                id="category"
                                type="text"
                                name="category"
                                placeholder="Enter category"
                                value={product.category}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="admin-field">

                            <label htmlFor="price">
                                Price (₹)
                            </label>

                            <input
                                id="price"
                                type="number"
                                name="price"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter price"
                                value={product.price}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="admin-field">

                            <label htmlFor="quantity">
                                Quantity
                            </label>

                            <input
                                id="quantity"
                                type="number"
                                name="quantity"
                                min="0"
                                step="1"
                                placeholder="Enter quantity"
                                value={product.quantity}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        <div className="admin-field full-width">

                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                placeholder="Enter product description"
                                value={product.description}
                                onChange={handleChange}
                                required
                            />

                        </div>


                        {/* Product Image */}

                        <div className="admin-field full-width">

                            <label htmlFor="image">
                                Product Image
                            </label>

                            <input
                                key={fileKey}
                                id="image"
                                type="file"
                                accept="image/*"
                                onChange={handleImage}
                            />

                            {product.image && (

                                <img
                                    className="admin-preview"
                                    src={product.image}
                                    alt="Product preview"
                                />

                            )}

                        </div>


                        {/* Form Buttons */}

                        <div className="admin-form-buttons full-width">

                            <button
                                type="submit"
                                className="admin-save"
                            >
                                {editId !== null
                                    ? "Update Product"
                                    : "Add Product"}
                            </button>

                            <button
                                type="button"
                                className="admin-reset"
                                onClick={() => {
                                    resetForm();
                                    setMessage("");
                                }}
                            >
                                {editId !== null
                                    ? "Cancel"
                                    : "Reset"}
                            </button>

                        </div>

                    </form>


                    {message && (

                        <p className="admin-message" role="status">
                            {message}
                        </p>

                    )}

                </section>


                {/* 12.5 Product List */}

                <section className="admin-product-section">

                    <h2>
                        Products ({filteredProducts.length})
                    </h2>


                    {filteredProducts.length === 0 ? (

                        <p className="admin-empty">
                            No products found.
                        </p>

                    ) : (

                        <div className="admin-table-container">

                            <table className="admin-table">

                                <thead>

                                    <tr>
                                        <th>Image</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredProducts.map(item => (

                                        <tr key={item.id}>

                                            <td>

                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="admin-product-image"
                                                />

                                            </td>

                                            <td>{item.name}</td>

                                            <td>{item.category}</td>

                                            <td>
                                                ₹{item.price}
                                            </td>

                                            <td>{item.quantity}</td>

                                            <td>

                                                <span
                                                    className={
                                                        item.quantity > 0
                                                            ? "admin-available"
                                                            : "admin-unavailable"
                                                    }
                                                >
                                                    {item.quantity > 0
                                                        ? "Available"
                                                        : "Out of Stock"}
                                                </span>

                                            </td>


                                            <td>

                                                <div className="admin-actions">

                                                    <button
                                                        className="admin-edit"
                                                        onClick={() =>
                                                            editProduct(item)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="admin-delete"
                                                        onClick={() =>
                                                            deleteProduct(item.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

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
// 13. EXPORT COMPONENT
// ==========================================

export default Admin;