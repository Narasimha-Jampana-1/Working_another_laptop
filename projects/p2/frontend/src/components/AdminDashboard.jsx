// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 State management kosam React Hook
import { useState } from "react";

// 1.2 Existing Admin component import
import Admin from "../mandatory/Admin";

// 1.3 Admin Dashboard CSS import
import "./AdminDashboard.css";


// ==========================================
// 2. ADMIN DASHBOARD COMPONENT
// ==========================================

// 2.1 App.jsx nunchi products and functions receive chestundi
function AdminDashboard({
    products,
    setProducts,
    onLogout
}) {


    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Product management page visibility
    const [showProducts, setShowProducts] = useState(false);


    // ==========================================
    // 4. DASHBOARD CALCULATIONS
    // ==========================================

    // 4.1 Total products count
    const totalProducts = products.length;


    // 4.2 Available products count
    const availableProducts = products.filter(
        item => item.quantity > 0
    ).length;


    // 4.3 Out of stock products count
    const outOfStock = products.filter(
        item => item.quantity === 0
    ).length;


    // 4.4 Total stock units calculate chestundi
    const totalStock = products.reduce(

        (total, item) => total + item.quantity,

        0
    );


    // 4.5 Total inventory value calculate chestundi
    const inventoryValue = products.reduce(

        (total, item) =>
            total + item.price * item.quantity,

        0
    );


    // 4.6 Quantity 5 or below unna products identify chestundi
    const lowStockProducts = products.filter(
        item => item.quantity <= 5
    );


    // ==========================================
    // 5. PRODUCT MANAGEMENT PAGE
    // ==========================================

    // 5.1 Manage Products click chesinappudu Admin display
    if (showProducts) {

        return (

            // 5.2 React Fragment
            <>

                {/* 5.2.1 Back navigation container */}

                <div className="ad-backbar">

                    {/* 5.2.2 Back to Dashboard button */}

                    <button
                        type="button"
                        className="ad-outline-button"
                        onClick={() => setShowProducts(false)}
                    >
                        Back to Dashboard
                    </button>

                </div>


                {/* 5.2.3 Existing Admin component display */}

                <Admin
                    products={products}
                    setProducts={setProducts}
                    onLogout={onLogout}
                />

            </>
        );
    }


    // ==========================================
    // 6. ADMIN DASHBOARD USER INTERFACE
    // ==========================================

    return (

        // 6.1 Complete dashboard container
        <div className="ad-page">


            {/* ==========================================
                7. ADMIN NAVBAR
            ========================================== */}

            {/* 7.1 Navbar container */}

            <header className="ad-navbar">

                {/* 7.2 Company name */}

                <h1>SNR COMMERS</h1>


                {/* 7.3 Admin account actions */}

                <div className="ad-nav-actions">

                    {/* 7.3.1 Admin role */}

                    <span>Administrator</span>


                    {/* 7.3.2 Logout button */}

                    <button
                        type="button"
                        className="ad-primary-button"
                        onClick={onLogout}
                    >
                        Logout
                    </button>

                </div>

            </header>


            {/* ==========================================
                8. MAIN DASHBOARD
            ========================================== */}

            {/* 8.1 Main dashboard container */}

            <main className="ad-main">


                {/* 8.2 Dashboard heading section */}

                <div className="ad-heading">

                    <div>

                        {/* 8.2.1 Dashboard heading */}

                        <h2>Admin Dashboard</h2>


                        {/* 8.2.2 Dashboard description */}

                        <p>
                            Manage your store and inventory.
                        </p>

                    </div>


                    {/* 8.3 Manage Products button */}

                    <button
                        type="button"
                        className="ad-primary-button"
                        onClick={() => setShowProducts(true)}
                    >
                        Manage Products
                    </button>

                </div>


                {/* ==========================================
                    9. DASHBOARD STATISTICS
                ========================================== */}

                {/* 9.1 Statistics cards container */}

                <div className="ad-stats">


                    {/* 9.2 Total Products card */}

                    <div className="ad-stat-card">

                        <p>Total Products</p>

                        <h2>{totalProducts}</h2>

                    </div>


                    {/* 9.3 Available Products card */}

                    <div className="ad-stat-card available-stat">

                        <p>Available Products</p>

                        <h2>{availableProducts}</h2>

                    </div>


                    {/* 9.4 Out of Stock card */}

                    <div className="ad-stat-card warning-stat">

                        <p>Out of Stock</p>

                        <h2>{outOfStock}</h2>

                    </div>


                    {/* 9.5 Total Stock Units card */}

                    <div className="ad-stat-card">

                        <p>Total Stock Units</p>

                        <h2>{totalStock}</h2>

                    </div>


                    {/* 9.6 Total Inventory Value card */}

                    <div className="ad-stat-card">

                        <p>Inventory Value</p>

                        <h2>
                            ₹{inventoryValue.toLocaleString("en-IN")}
                        </h2>

                    </div>

                </div>


                {/* ==========================================
                    10. LOW STOCK PRODUCTS
                ========================================== */}

                {/* 10.1 Low stock section container */}

                <section className="ad-section">


                    {/* 10.2 Section heading */}

                    <h2>Low Stock and Out of Stock</h2>


                    {/* 10.3 Empty low stock products checking */}

                    {lowStockProducts.length === 0 ? (

                        <p className="ad-empty">
                            No low-stock products found.
                        </p>

                    ) : (

                        // 10.4 Responsive table container
                        <div className="ad-table-wrapper">


                            {/* 10.5 Low stock products table */}

                            <table className="ad-table">


                                {/* 10.5.1 Table headings */}

                                <thead>

                                    <tr>

                                        <th>Product</th>

                                        <th>Category</th>

                                        <th>Quantity</th>

                                        <th>Status</th>

                                    </tr>

                                </thead>


                                {/* 10.5.2 Table body */}

                                <tbody>


                                    {/* 10.5.3 Low stock products looping */}

                                    {lowStockProducts.map(item => (

                                        <tr key={item.id}>


                                            {/* 10.5.3.1 Product Name */}

                                            <td>{item.name}</td>


                                            {/* 10.5.3.2 Product Category */}

                                            <td>{item.category}</td>


                                            {/* 10.5.3.3 Product Quantity */}

                                            <td>{item.quantity}</td>


                                            {/* 10.5.3.4 Product Stock Status */}

                                            <td>

                                                <span
                                                    className={
                                                        item.quantity === 0
                                                            ? "ad-out-stock"
                                                            : "ad-low-stock"
                                                    }
                                                >
                                                    {item.quantity === 0
                                                        ? "Out of Stock"
                                                        : "Low Stock"}
                                                </span>

                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </section>


                {/* ==========================================
                    11. PRODUCT MANAGEMENT
                ========================================== */}

                {/* 11.1 Product management container */}

                <section className="ad-section">


                    {/* 11.2 Product management heading */}

                    <h2>Product Management</h2>


                    {/* 11.3 Product management description */}

                    <p>
                        Add, search, update and delete store products.
                    </p>


                    {/* 11.4 Existing Admin component open chestundi */}

                    <button
                        type="button"
                        className="ad-primary-button"
                        onClick={() => setShowProducts(true)}
                    >
                        Open Product Management
                    </button>

                </section>

            </main>

        </div>
    );
}


// ==========================================
// 12. EXPORT COMPONENT
// ==========================================

// 12.1 App.jsx lo access cheyadaniki export
export default AdminDashboard;