// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Profile name edit state kosam React Hook
import { useState } from "react";

// 1.2 Profile page styling import
import "./Profile.css";


// ==========================================
// 2. PROFILE COMPONENT
// ==========================================

// 2.1 User details, saved addresses & order history chupistundi
function Profile({
    user,
    addresses,
    orders,
    onUpdateUserName,
    onCancelOrder,
    onBackToShop,
    onLogout
}) {

    // ==========================================
    // 3. STATE MANAGEMENT
    // ==========================================

    // 3.1 Editable display name
    const [displayName, setDisplayName] = useState(user?.name || "Customer");

    // 3.2 Save confirmation message
    const [savedNote, setSavedNote] = useState("");


    // ==========================================
    // 4. EVENT HANDLERS
    // ==========================================

    // 4.1 Display name update chestundi
    function handleSaveProfile(event) {
        event.preventDefault();
        const trimmed = displayName.trim();
        if (!trimmed) return;

        onUpdateUserName(trimmed);
        setSavedNote("Profile name updated.");
    }


    // ==========================================
    // 5. JSX UI RENDER
    // ==========================================

    // 5.1 Profile page layout return chestundi
    return (
        <div className="prof-page">
            {/* 5.2 Top bar */}
            <header className="prof-topbar">
                <span className="prof-logo">SNR COMMERS • PROFILE</span>
                <div className="prof-top-actions">
                    <button type="button" className="prof-back-btn" onClick={onBackToShop}>
                        ← Back to Shop
                    </button>
                    <button type="button" className="prof-logout-btn" onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            {/* 5.3 Main content */}
            <main className="prof-main">
                {/* 5.3.1 Account details card */}
                <section className="prof-panel">
                    <h1 className="prof-title">My Account</h1>
                    <p className="prof-meta">
                        Email: <strong>{user?.email}</strong> | Role: <strong>{user?.role}</strong>
                    </p>

                    {savedNote && <p className="prof-success">{savedNote}</p>}

                    <form className="prof-form" onSubmit={handleSaveProfile}>
                        <label htmlFor="prof-name" className="prof-label">
                            Display Name
                        </label>
                        <div className="prof-form-row">
                            <input
                                id="prof-name"
                                type="text"
                                className="prof-input"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                            />
                            <button type="submit" className="prof-yellow-btn">
                                Save Name
                            </button>
                        </div>
                    </form>
                </section>

                {/* 5.3.2 Saved addresses card */}
                <section className="prof-panel">
                    <h2 className="prof-subtitle">Saved Addresses ({addresses.length})</h2>
                    {addresses.length === 0 ? (
                        <p className="prof-muted">No saved addresses yet.</p>
                    ) : (
                        <div className="prof-list">
                            {addresses.map((addr) => (
                                <article key={addr.id} className="prof-item-card">
                                    <strong>{addr.fullName}</strong> ({addr.phone})
                                    <p className="prof-muted">
                                        {addr.street}, {addr.city} - {addr.pincode}
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* 5.3.3 UPDATED: Order history & simulated 6-step tracking */}
                <section className="prof-panel">
                    <h2 className="prof-subtitle">My Orders ({orders.length})</h2>
                    {orders.length === 0 ? (
                        <p className="prof-muted">You have not placed any orders yet.</p>
                    ) : (
                        <div className="prof-list">
                            {orders.map((ord) => {
                                const trackingSteps = [
                                    "Order Placed",
                                    "Confirmed",
                                    "Packed",
                                    "Shipped",
                                    "Out for Delivery",
                                    "Delivered"
                                ];
                                const isCancelled = ord.status.includes("Cancelled");

                                return (
                                    <article key={ord.id} className="prof-item-card">
                                        <div className="prof-order-head">
                                            <strong>Order #{ord.id}</strong>
                                            <span className={`prof-status-pill ${isCancelled ? "is-cancel" : ""}`}>
                                                {ord.status}
                                            </span>
                                        </div>
                                        <p className="prof-muted">
                                            Date: {ord.date} | Payment: {ord.paymentMethod} | Total:{" "}
                                            <strong>₹{ord.total}</strong>
                                        </p>

                                        {!isCancelled && (
                                            <div className="prof-track-bar" aria-label="Simulated order tracking">
                                                {trackingSteps.map((step, idx) => (
                                                    <span
                                                        key={step}
                                                        className={`prof-track-step ${idx === 0 ? "is-done" : ""}`}
                                                    >
                                                        {step}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {!isCancelled && onCancelOrder && (
                                            <button
                                                type="button"
                                                className="prof-cancel-btn"
                                                onClick={() => onCancelOrder(ord.id)}
                                            >
                                                Cancel Order
                                            </button>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}


// ==========================================
// 6. EXPORT
// ==========================================

// 6.1 App.jsx lo render cheyadaniki export chestundi
export default Profile;
