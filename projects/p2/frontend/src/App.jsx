// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 State management
import { useState } from "react";

// 1.2 Login component
import Login from "./mandatory/Login";

// 1.3 Admin Dashboard component
import AdminDashboard from "./components/AdminDashboard";

// 1.4 User Dashboard component
import UserDashboard from "./components/UserDashboard";

// 1.5 Application CSS
import "./App.css";

// 1.6 NEW: Products dataset import
import productData from "./dataset/products_data.json";


// ==========================================
// 2. MAIN APP COMPONENT
// ==========================================

function App() {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Logged-in user details
    const [user, setUser] = useState(null);


    // 3.2 UPDATED: Dataset products initialize chestundi
    const [products, setProducts] = useState(() =>

        productData.products.map(product => ({

            // 3.2.1 Existing product details preserve
            ...product,

            // 3.2.2 Title ni name ga convert
            name: product.title,

            // 3.2.3 Stock ni quantity ga convert
            quantity: product.stock,

            // 3.2.4 Thumbnail ni image ga convert
            image: product.thumbnail,

            // 3.2.5 Customer reviews preserve
            reviews: product.reviews || []

        }))
    );


    // 3.3 Customer shopping cart data
    const [cart, setCart] = useState([]);


    // ==========================================
    // 4. AUTHENTICATION FUNCTIONS
    // ==========================================

    // 4.1 Login function
    function handleLogin(userData) {

        // 4.1.1 User details store chestundi
        setUser(userData);
    }


    // 4.2 Logout function
    function handleLogout() {

        // 4.2.1 User details clear chestundi
        setUser(null);

        // 4.2.2 Customer cart clear chestundi
        setCart([]);
    }


    // ==========================================
    // 5. CART MANAGEMENT
    // ==========================================

    // 5.1 Add to cart function
    function addToCart(product) {

        // 5.2 Stock availability checking
        if (product.quantity <= 0) {
            return;
        }


        // 5.3 Previous cart state access
        setCart(prev => {

            // 5.3.1 Product already cart lo unda ani check
            const existingItem = prev.find(
                item => item.productId === product.id
            );


            // 5.4 Existing product quantity update
            if (existingItem) {

                // 5.4.1 Stock limit checking
                if (existingItem.quantity >= product.quantity) {
                    return prev;
                }


                // 5.4.2 Matching product quantity increase
                return prev.map(item =>

                    item.productId === product.id

                        ? {
                            ...item,
                            quantity: item.quantity + 1
                        }

                        : item
                );
            }


            // 5.5 New product cart lo add chestundi
            return [

                // 5.5.1 Previous items preserve
                ...prev,

                // 5.5.2 New cart item
                {
                    productId: product.id,
                    quantity: 1
                }
            ];
        });
    }


    // ==========================================
    // 6. LOGIN PAGE
    // ==========================================

    // 6.1 User login checking
    if (!user) {

        return (
            <Login
                onLogin={handleLogin}
            />
        );
    }


    // ==========================================
    // 7. ADMIN DASHBOARD
    // ==========================================

    // 7.1 Admin role checking
    if (user.role === "admin") {

        return (

            // 7.1.1 Admin Dashboard and required props
            <AdminDashboard
                products={products}
                setProducts={setProducts}
                onLogout={handleLogout}
            />
        );
    }


    // ==========================================
    // 8. USER DASHBOARD
    // ==========================================

    return (

        // 8.1 User Dashboard and required props
        <UserDashboard
            user={user}
            products={products}
            cart={cart}
            onAddToCart={addToCart}
            onLogout={handleLogout}
        />
    );
}


// ==========================================
// 9. EXPORT COMPONENT
// ==========================================

// 9.1 App component export
export default App;