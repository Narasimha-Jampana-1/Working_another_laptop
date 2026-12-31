// ======================================
// 1. IMPORT CSS
// ======================================

import "./App.css";


// ======================================
// 2. IMPORT REACT HOOKS
// ======================================

import { useState, useEffect } from "react";


// ======================================
// 3. IMPORT API
// ======================================

import { fetchProducts } from "./api/products";


// ======================================
// 4. IMPORT COMPONENTS
// ======================================

import Navbar from "./components/Navbar";
import Categories from "./components/Categories";
import Banner from "./components/Banner";
import ProductList from "./components/ProductList";
import Footer from "./components/Footer";

// FUTURE: Import Filter Component
// FUTURE: Import ProductDetails Component
// FUTURE: Import Reviews Component
// FUTURE: Import Cart Page
// FUTURE: Import Account Page
// FUTURE: Import Checkout Page
// FUTURE: Import React Router


// ======================================
// 5. MAIN APP COMPONENT
// ======================================

function App() {

    // ======================================
    // 5.1 STATE MANAGEMENT
    // ======================================

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // NEW: Category filter state
    const [selectedCategory, setSelectedCategory] = useState("All");

    // FUTURE: Add search state here

    // FUTURE: Add price filter state here

    // FUTURE: Add sorting state here

    // FUTURE: Add cart state here

    // FUTURE: Add account state here


    // ======================================
    // 5.2 API HANDLING
    // ======================================

    useEffect(() => {

        async function loadProducts() {
            try {
                const data = await fetchProducts();
                setProducts(data);
            }
            catch (err) {
                setError(err.message);
            }
            finally {
                setLoading(false);
            }
        }

        loadProducts();

    }, []);


    // ======================================
    // 5.3 LOADING HANDLING
    // ======================================

    if (loading) {
        return <h2>Loading products...</h2>;
    }


    // ======================================
    // 5.4 ERROR HANDLING
    // ======================================

    if (error) {
        return <h2>{error}</h2>;
    }


    // ======================================
    // 5.5 CATEGORY FILTERING FUNCTIONALITY
    // ======================================

    // NEW: Filter products based on selected category

    const filteredProducts = selectedCategory === "All"
        ? products
        : products.filter(
            product => product.category === selectedCategory
        );


    // ======================================
    // 5.6 FUTURE: SEARCH FUNCTIONALITY
    // ======================================

    // Add search filtering logic here


    // ======================================
    // 5.7 FUTURE: PRICE FILTERING
    // ======================================

    // Add price filtering logic here


    // ======================================
    // 5.8 FUTURE: SORTING FUNCTIONALITY
    // ======================================

    // Add product sorting logic here


    // ======================================
    // 5.9 FUTURE: CART FUNCTIONALITY
    // ======================================

    // Add to cart functionality

    // Remove from cart functionality

    // Update product quantity

    // Calculate total cart price


    // ======================================
    // 5.10 FUTURE: BUY NOW FUNCTIONALITY
    // ======================================


    // ======================================
    // 5.11 FUTURE: ACCOUNT FUNCTIONALITY
    // ======================================


    // ======================================
    // 6. WEBSITE UI
    // ======================================

    return (
        <div>

            {/* Website Heading */}
            <h1>Flipkart Clone</h1>


            {/* 1. Navbar Component */}

            <Navbar />

            {/* FUTURE: Pass search and cart props to Navbar */}


            {/* 2. Categories Component - UPDATED */}

            <Categories
                products={products}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
            />


            {/* 3. Banner Component */}

            <Banner />


            {/* 4. Total Products - UPDATED */}

            <h3>Total Products: {filteredProducts.length}</h3>


            {/* 5. FUTURE: Add Filter Component Here */}


            {/* 6. ProductList Component - UPDATED */}

            <ProductList products={filteredProducts} />


            {/* FUTURE: Display No Products Found message */}


            {/* 7. Footer Component */}

            <Footer />


            {/* FUTURE: Add routing for ProductDetails,
                Cart, Account and Checkout pages.
                We will reorganize the page layout
                when implementing React Router. */}

        </div>
    );
}


// ======================================
// 7. EXPORT APP
// ======================================

export default App;