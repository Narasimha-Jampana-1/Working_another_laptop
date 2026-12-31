// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Cart CSS import
import "./Cart.css";


// ==========================================
// 2. CART COMPONENT
// ==========================================

// 2.1 Shopping cart items, quantity controls & checkout summary chupistundi
function Cart({
    cartItems,
    onUpdateQty,
    onRemoveItem,
    onProceedToDelivery,
    onBackToShop
}) {

    // ==========================================
    // 3. DERIVED CALCULATIONS
    // ==========================================

    // 3.1 Total items quantity calculate chestundi
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.qty, 0);

    // 3.2 Cart subtotal calculate chestundi
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    // 3.3 Delivery fee rule (₹999 paina free, lekapothe ₹49)
    const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 49;

    // 3.4 Final payable amount
    const finalTotal = subtotal + deliveryFee;


    // ==========================================
    // 4. JSX UI RENDER
    // ==========================================

    // 4.1 Cart page main layout return chestundi
    return (
        <div className="cart-page">
            {/* 4.2 Top bar */}
            <header className="cart-topbar">
                <span className="cart-logo">SNR COMMERS • CART</span>
                <button type="button" className="cart-back-btn" onClick={onBackToShop}>
                    ← Back to Shop
                </button>
            </header>

            {/* 4.3 Main content */}
            <main className="cart-main">
                {/* 4.3.1 Empty cart state */}
                {cartItems.length === 0 ? (
                    <section className="cart-empty">
                        <h2>Your cart is empty</h2>
                        <p>Add products from the store to see them here.</p>
                        <button type="button" className="cart-yellow-btn" onClick={onBackToShop}>
                            Continue Shopping
                        </button>
                    </section>
                ) : (
                    <div className="cart-layout">
                        {/* 4.3.2 Cart items list */}
                        <section className="cart-items-panel" aria-label="Cart items">
                            <h1 className="cart-heading">Shopping Cart ({totalQuantity})</h1>

                            {cartItems.map((item) => (
                                <article key={item.id} className="cart-item-row">
                                    {/* 4.3.2.1 Product image */}
                                    <img
                                        src={item.image || "/images/electronics.svg"}
                                        alt={item.name}
                                        className="cart-item-img"
                                        onError={(e) => {
                                            e.currentTarget.src = "/images/electronics.svg";
                                        }}
                                    />

                                    {/* 4.3.2.2 Product info */}
                                    <div className="cart-item-info">
                                        <h3 className="cart-item-title">{item.name}</h3>
                                        <p className="cart-item-price">₹{item.price} each</p>
                                        <p className="cart-item-stock">Available stock: {item.stock}</p>
                                    </div>

                                    {/* 4.3.2.3 Quantity controls & Remove */}
                                    <div className="cart-item-controls">
                                        <div className="cart-qty-box">
                                            <button
                                                type="button"
                                                className="cart-qty-btn"
                                                onClick={() => onUpdateQty(item.id, item.qty - 1)}
                                                disabled={item.qty <= 1}
                                                aria-label={`Decrease quantity for ${item.name}`}
                                            >
                                                -
                                            </button>
                                            <span className="cart-qty-val">{item.qty}</span>
                                            <button
                                                type="button"
                                                className="cart-qty-btn"
                                                onClick={() => onUpdateQty(item.id, item.qty + 1)}
                                                disabled={item.qty >= item.stock}
                                                aria-label={`Increase quantity for ${item.name}`}
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="cart-remove-btn"
                                            onClick={() => onRemoveItem(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </section>

                        {/* 4.3.3 Order summary card */}
                        <aside className="cart-summary-panel" aria-label="Price summary">
                            <h2 className="cart-summary-title">Price Summary</h2>
                            <div className="cart-summary-line">
                                <span>Subtotal ({totalQuantity} items)</span>
                                <strong>₹{subtotal}</strong>
                            </div>
                            <div className="cart-summary-line">
                                <span>Delivery Charges</span>
                                <strong>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</strong>
                            </div>
                            <hr className="cart-divider" />
                            <div className="cart-summary-total">
                                <span>Total Amount</span>
                                <strong>₹{finalTotal}</strong>
                            </div>
                            <button
                                type="button"
                                className="cart-yellow-btn is-full"
                                onClick={onProceedToDelivery}
                            >
                                Proceed to Delivery
                            </button>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}


// ==========================================
// 5. EXPORT
// ==========================================

// 5.1 App.jsx lo render cheyadaniki export chestundi
export default Cart;
