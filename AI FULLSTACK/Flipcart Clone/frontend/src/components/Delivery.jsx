// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Address, payment & confirmation state kosam React Hook
import { useState } from "react";

// 1.2 Delivery page styling import
import "./Delivery.css";


// ==========================================
// 2. DELIVERY & CHECKOUT COMPONENT
// ==========================================

// 2.1 Delivery address, simulated payment & order confirmation handle chestundi
function Delivery({
    cartItems,
    addresses,
    onAddAddress,
    onPlaceOrder,
    onBackToCart,
    onGoToProfile,
    onBackToShop
}) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Selected saved address ID
    const [selectedAddressId, setSelectedAddressId] = useState(
        addresses[0]?.id || null
    );

    // 3.2 New address form fields
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [street, setStreet] = useState("");
    const [city, setCity] = useState("");
    const [pincode, setPincode] = useState("");

    // 3.3 Simulated payment method
    const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery (Demo)");

    // 3.4 Validation error message
    const [errorMessage, setErrorMessage] = useState("");

    // 3.5 Placed order confirmation object
    const [confirmedOrder, setConfirmedOrder] = useState(null);


    // ==========================================
    // 4. DERIVED TOTALS
    // ==========================================

    // 4.1 Subtotal & delivery calculation
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const deliveryFee = subtotal === 0 || subtotal >= 999 ? 0 : 49;
    const finalTotal = subtotal + deliveryFee;


    // ==========================================
    // 5. EVENT HANDLERS
    // ==========================================

    // 5.1 New address validate chesi save chestundi
    function handleSaveAddress(event) {
        event.preventDefault();
        setErrorMessage("");

        if (!fullName.trim() || !street.trim() || !city.trim()) {
            setErrorMessage("Please fill in name, street address, and city.");
            return;
        }
        if (!/^\d{10}$/.test(phone.trim())) {
            setErrorMessage("Please enter a valid 10-digit phone number.");
            return;
        }
        if (!/^\d{6}$/.test(pincode.trim())) {
            setErrorMessage("Please enter a valid 6-digit pincode.");
            return;
        }

        const newAddr = {
            id: Date.now(),
            fullName: fullName.trim(),
            phone: phone.trim(),
            street: street.trim(),
            city: city.trim(),
            pincode: pincode.trim()
        };

        onAddAddress(newAddr);
        setSelectedAddressId(newAddr.id);
        setFullName("");
        setPhone("");
        setStreet("");
        setCity("");
        setPincode("");
    }

    // 5.2 Simulated order place chestundi
    function handleConfirmOrder() {
        setErrorMessage("");

        if (cartItems.length === 0) {
            setErrorMessage("Your cart is empty.");
            return;
        }

        const chosenAddress = addresses.find((a) => a.id === selectedAddressId);
        if (!chosenAddress) {
            setErrorMessage("Please select or add a delivery address.");
            return;
        }

        const order = {
            id: `SNR-${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleDateString(),
            items: cartItems,
            total: finalTotal,
            paymentMethod,
            address: chosenAddress,
            status: "Order Placed (Simulated)"
        };

        onPlaceOrder(order);
        setConfirmedOrder(order);
    }


    // ==========================================
    // 6. JSX UI RENDER
    // ==========================================

    // 6.1 Order placed confirmation screen
    if (confirmedOrder) {
        return (
            <div className="del-page">
                <header className="del-topbar">
                    <span className="del-logo">SNR COMMERS • ORDER CONFIRMED</span>
                </header>
                <main className="del-main">
                    <section className="del-confirm-card">
                        <span className="del-confirm-badge">SIMULATED ORDER PLACED</span>
                        <h1>Thank you for shopping!</h1>
                        <p>
                            Order ID: <strong>{confirmedOrder.id}</strong> | Total:{" "}
                            <strong>₹{confirmedOrder.total}</strong>
                        </p>
                        <p className="del-muted">
                            Delivering to: {confirmedOrder.address.fullName},{" "}
                            {confirmedOrder.address.street}, {confirmedOrder.address.city} -{" "}
                            {confirmedOrder.address.pincode}
                        </p>
                        <div className="del-confirm-actions">
                            <button type="button" className="del-yellow-btn" onClick={onGoToProfile}>
                                View My Orders
                            </button>
                            <button type="button" className="del-secondary-btn" onClick={onBackToShop}>
                                Continue Shopping
                            </button>
                        </div>
                    </section>
                </main>
            </div>
        );
    }

    // 6.2 Delivery & checkout form layout
    return (
        <div className="del-page">
            <header className="del-topbar">
                <span className="del-logo">SNR COMMERS • DELIVERY</span>
                <button type="button" className="del-back-btn" onClick={onBackToCart}>
                    ← Back to Cart
                </button>
            </header>

            <main className="del-main">
                {errorMessage && (
                    <div className="del-error" role="alert">
                        {errorMessage}
                    </div>
                )}

                <div className="del-layout">
                    {/* 6.2.1 Left column: Saved addresses + Add address form */}
                    <section className="del-panel">
                        <h2 className="del-title">1. Select Delivery Address</h2>

                        {addresses.length === 0 ? (
                            <p className="del-muted">No saved address yet. Add one below.</p>
                        ) : (
                            <div className="del-address-list">
                                {addresses.map((addr) => (
                                    <label key={addr.id} className="del-address-card">
                                        <input
                                            type="radio"
                                            name="deliveryAddress"
                                            checked={selectedAddressId === addr.id}
                                            onChange={() => setSelectedAddressId(addr.id)}
                                        />
                                        <div>
                                            <strong>{addr.fullName}</strong> ({addr.phone})
                                            <p className="del-muted">
                                                {addr.street}, {addr.city} - {addr.pincode}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}

                        <h3 className="del-subtitle">Add New Address</h3>
                        <form className="del-form" onSubmit={handleSaveAddress} noValidate>
                            <input
                                type="text"
                                className="del-input"
                                placeholder="Full Name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                            <input
                                type="tel"
                                className="del-input"
                                placeholder="10-digit Phone Number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                            <input
                                type="text"
                                className="del-input"
                                placeholder="House No, Street, Area"
                                value={street}
                                onChange={(e) => setStreet(e.target.value)}
                            />
                            <div className="del-form-row">
                                <input
                                    type="text"
                                    className="del-input"
                                    placeholder="City"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                />
                                <input
                                    type="text"
                                    className="del-input"
                                    placeholder="6-digit Pincode"
                                    value={pincode}
                                    onChange={(e) => setPincode(e.target.value)}
                                />
                            </div>
                            <button type="submit" className="del-secondary-btn">
                                + Save Address
                            </button>
                        </form>
                    </section>

                    {/* 6.2.2 Right column: Payment & Order summary */}
                    <aside className="del-panel">
                        <h2 className="del-title">2. Payment (Simulated)</h2>
                        <div className="del-payment-list">
                            {[
                                "Cash on Delivery (Demo)",
                                "UPI (Simulated)",
                                "Debit / Credit Card (Simulated)"
                            ].map((method) => (
                                <label key={method} className="del-payment-option">
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        checked={paymentMethod === method}
                                        onChange={() => setPaymentMethod(method)}
                                    />
                                    <span>{method}</span>
                                </label>
                            ))}
                        </div>

                        <hr className="del-divider" />
                        <div className="del-summary-row">
                            <span>Items ({cartItems.reduce((s, i) => s + i.qty, 0)})</span>
                            <strong>₹{subtotal}</strong>
                        </div>
                        <div className="del-summary-row">
                            <span>Delivery</span>
                            <strong>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</strong>
                        </div>
                        <div className="del-summary-total">
                            <span>Final Payable</span>
                            <strong>₹{finalTotal}</strong>
                        </div>

                        <button
                            type="button"
                            className="del-yellow-btn is-full"
                            onClick={handleConfirmOrder}
                        >
                            Place Order (Demo)
                        </button>
                    </aside>
                </div>
            </main>
        </div>
    );
}


// ==========================================
// 7. EXPORT
// ==========================================

// 7.1 App.jsx lo render cheyadaniki export chestundi
export default Delivery;
