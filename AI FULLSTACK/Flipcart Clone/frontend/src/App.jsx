// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Navigation, user, cart, wishlist & orders state kosam React Hook
import { useState } from "react";

// 1.2 Initial mock products dataset import
import initialProducts from "./dataset/products";

// 1.3 Auth & Dashboard components import
import Login from "./mandatory/Login";
import Admin from "./mandatory/Admin";
import UserDashboard from "./mandatory/UserDashboard";
import AdminDashboard from "./mandatory/AdminDashboard";

// 1.4 NEW: Customer feature pages import
import Cart from "./components/Cart";
import Delivery from "./components/Delivery";
import Wishlist from "./components/Wishlist";
import Profile from "./components/Profile";
import ProductDetails from "./components/ProductDetails";

// 1.5 App layout styling import
import "./App.css";


// ==========================================
// 2. APP COMPONENT
// ==========================================

// 2.1 Root component - Auth, Dashboards & Customer Pages anni connect chestundi
function App() {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Active screen when logged out ("login" | "admin")
    const [activePage, setActivePage] = useState("login");

    // 3.2 Logged-in demo user details store chestundi
    const [currentUser, setCurrentUser] = useState(null);

    // 3.3 Shared products list (Customer & Admin dashboards sync kosam)
    const [products, setProducts] = useState(initialProducts);

    // 3.4 NEW: Active customer page ("dashboard" | "cart" | "delivery" | "wishlist" | "profile")
    const [customerView, setCustomerView] = useState("dashboard");

    // 3.5 NEW: Shared shopping cart items
    const [cartItems, setCartItems] = useState([]);

    // 3.6 NEW: Shared wishlist product IDs
    const [wishlistIds, setWishlistIds] = useState([]);

    // 3.7 NEW: Saved delivery addresses
    const [addresses, setAddresses] = useState([]);

    // 3.8 NEW: Placed demo orders
    const [orders, setOrders] = useState([]);

    // 3.9 NEW: Selected product for ProductDetails page
    const [selectedProduct, setSelectedProduct] = useState(null);


    // ==========================================
    // 4. EVENT HANDLERS
    // ==========================================

    // 4.1 Customer or Admin login success aithe user save chestundi
    function handleAuthSuccess(userData) {
        setCurrentUser(userData);
        setCustomerView("dashboard");
    }

    // 4.2 Logout click chesthe user state clear chestundi
    function handleLogout() {
        setCurrentUser(null);
        setCustomerView("dashboard");
    }

    // 4.3 Admin dashboard nunchi kotha product add chestundi
    function handleAddProduct(newProduct) {
        setProducts((prev) => [newProduct, ...prev]);
    }

    // 4.4 Admin dashboard nunchi product delete chestundi
    function handleDeleteProduct(productId) {
        setProducts((prev) => prev.filter((item) => item.id !== productId));
    }

    // 4.5 NEW: Product ni cart lo add chestundi (stock check tho)
    function handleAddToCart(product) {
        if (product.stock <= 0) {
            return `${product.name} is currently out of stock.`;
        }

        const existing = cartItems.find((c) => c.id === product.id);
        if (existing && existing.qty >= product.stock) {
            return `Maximum available stock reached for ${product.name}.`;
        }

        setCartItems((prev) => {
            const found = prev.find((c) => c.id === product.id);
            if (found) {
                return prev.map((c) =>
                    c.id === product.id ? { ...c, qty: c.qty + 1 } : c
                );
            }
            return [...prev, { ...product, qty: 1 }];
        });

        return `Added "${product.name}" to cart.`;
    }

    // 4.6 NEW: Cart quantity update chestundi
    function handleUpdateCartQty(productId, newQty) {
        if (newQty < 1) return;
        setCartItems((prev) =>
            prev.map((item) =>
                item.id === productId && newQty <= item.stock
                    ? { ...item, qty: newQty }
                    : item
            )
        );
    }

    // 4.7 NEW: Cart nunchi product remove chestundi
    function handleRemoveFromCart(productId) {
        setCartItems((prev) => prev.filter((item) => item.id !== productId));
    }

    // 4.8 NEW: Buy Now click chesthe cart lo add chesi Delivery page open chestundi
    function handleBuyNow(product) {
        if (product.stock <= 0) return;
        const exists = cartItems.some((c) => c.id === product.id);
        if (!exists) {
            setCartItems((prev) => [...prev, { ...product, qty: 1 }]);
        }
        setCustomerView("delivery");
    }

    // 4.9 NEW: Wishlist toggle chestundi
    function handleToggleWishlist(productId) {
        setWishlistIds((prev) =>
            prev.includes(productId)
                ? prev.filter((id) => id !== productId)
                : [...prev, productId]
        );
    }

    // 4.10 NEW: Wishlist nunchi cart ki move chestundi
    function handleMoveToCart(product) {
        handleAddToCart(product);
        setWishlistIds((prev) => prev.filter((id) => id !== product.id));
    }

    // 4.11 NEW: Delivery address save chestundi
    function handleAddAddress(newAddress) {
        setAddresses((prev) => [newAddress, ...prev]);
    }

    // 4.12 NEW: Simulated order save chesi cart clear chestundi
    function handlePlaceOrder(order) {
        setOrders((prev) => [order, ...prev]);
        setCartItems([]);
    }

    // 4.13 NEW: Profile display name update chestundi
    function handleUpdateUserName(newName) {
        setCurrentUser((prev) => (prev ? { ...prev, name: newName } : prev));
    }

    // 4.14 NEW: Product card click chesthe ProductDetails open chestundi
    function handleSelectProduct(product) {
        setSelectedProduct(product);
        setCustomerView("details");
    }

    // 4.15 NEW: Order cancel chestundi (simulated)
    function handleCancelOrder(orderId) {
        setOrders((prev) =>
            prev.map((ord) =>
                ord.id === orderId ? { ...ord, status: "Cancelled (Simulated)" } : ord
            )
        );
    }


    // ==========================================
    // 5. JSX UI RENDER
    // ==========================================

    // 5.1 UPDATED: Customer logged in aithe active customerView render chestundi
    if (currentUser?.role === "customer") {
        if (customerView === "cart") {
            return (
                <Cart
                    cartItems={cartItems}
                    onUpdateQty={handleUpdateCartQty}
                    onRemoveItem={handleRemoveFromCart}
                    onProceedToDelivery={() => setCustomerView("delivery")}
                    onBackToShop={() => setCustomerView("dashboard")}
                />
            );
        }

        if (customerView === "delivery") {
            return (
                <Delivery
                    cartItems={cartItems}
                    addresses={addresses}
                    onAddAddress={handleAddAddress}
                    onPlaceOrder={handlePlaceOrder}
                    onBackToCart={() => setCustomerView("cart")}
                    onGoToProfile={() => setCustomerView("profile")}
                    onBackToShop={() => setCustomerView("dashboard")}
                />
            );
        }

        if (customerView === "wishlist") {
            const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
            return (
                <Wishlist
                    wishlistProducts={wishlistProducts}
                    onMoveToCart={handleMoveToCart}
                    onRemoveFromWishlist={handleToggleWishlist}
                    onBackToShop={() => setCustomerView("dashboard")}
                />
            );
        }

        if (customerView === "profile") {
            return (
                <Profile
                    user={currentUser}
                    addresses={addresses}
                    orders={orders}
                    onUpdateUserName={handleUpdateUserName}
                    onCancelOrder={handleCancelOrder}
                    onBackToShop={() => setCustomerView("dashboard")}
                    onLogout={handleLogout}
                />
            );
        }

        if (customerView === "details") {
            return (
                <ProductDetails
                    product={selectedProduct}
                    isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onToggleWishlist={handleToggleWishlist}
                    onBackToShop={() => setCustomerView("dashboard")}
                />
            );
        }

        return (
            <UserDashboard
                user={currentUser}
                products={products}
                cartItems={cartItems}
                wishlistIds={wishlistIds}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onToggleWishlist={handleToggleWishlist}
                onSelectProduct={handleSelectProduct}
                onNavigate={setCustomerView}
                onLogout={handleLogout}
            />
        );
    }

    // 5.2 Admin logged in aithe AdminDashboard render chestundi
    if (currentUser?.role === "admin") {
        return (
            <AdminDashboard
                user={currentUser}
                products={products}
                onAddProduct={handleAddProduct}
                onDeleteProduct={handleDeleteProduct}
                onLogout={handleLogout}
            />
        );
    }

    // 5.3 Logged out state lo Login / Admin switch bar + forms chupistundi
    return (
        <div className="app-shell">
            {/* 5.3.1 Top navigation bar */}
            <nav className="app-topbar" aria-label="Auth navigation">
                <span className="app-logo">SNR COMMERS</span>
                <div className="app-nav-actions">
                    <button
                        type="button"
                        className={`app-nav-btn ${activePage === "login" ? "is-active" : ""}`}
                        onClick={() => setActivePage("login")}
                    >
                        Customer Login
                    </button>
                    <button
                        type="button"
                        className={`app-nav-btn ${activePage === "admin" ? "is-active" : ""}`}
                        onClick={() => setActivePage("admin")}
                    >
                        Admin Login
                    </button>
                </div>
            </nav>

            {/* 5.3.2 Active auth form render chestundi */}
            {activePage === "login" ? (
                <Login
                    onLoginSuccess={handleAuthSuccess}
                    onSwitchToAdmin={() => setActivePage("admin")}
                />
            ) : (
                <Admin
                    onAdminLoginSuccess={handleAuthSuccess}
                    onSwitchToCustomer={() => setActivePage("login")}
                />
            )}
        </div>
    );
}


// ==========================================
// 6. EXPORT
// ==========================================

// 6.1 main.jsx lo render cheyadaniki export chestundi
export default App;
