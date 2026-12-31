# Mentor guide | SNR Commers

## 1. App ela start avutundi?

~~~text
index.html → src/main.jsx → App.jsx
                              ├─ no user → Login
                              ├─ admin → AdminDashboard → Admin
                              └─ customer → UserDashboard
                                  ├─ View Details → ProductDetails → Back
                                  ├─ Profile → Address → Save
                                  └─ Cart → Checkout → Payment
                                                │          ├─ failure → retry
                                          DeliveryMap      └─ success → OrderHistory
                                                                            └─ OrderTracking
~~~

Existing code lo cart and profile previews unnayi. Full cart, checkout, map, payment and tracking target features. First run chesi actual status verify cheyyi.

## 2. Folder and file map

| Location | Akkada em jarugutundi? | Eppudu edit cheyyali? |
|---|---|---|
| Project root | package.json scripts, lockfile versions, index.html mount point, Vite config | Setup or build issue |
| public/product-images/ | Browser direct ga load chese fallback images | Online link break ayithe |
| src/main.jsx | App ni root element ki mount chestundi | Startup issue |
| src/index.css | Default browser spacing and fonts set chestundi | Whole page spacing |
| src/App.jsx | Shared data and page selection manage chestundi | Two screens ki same data kavali |
| src/App.css | Shared color variables and layout | Whole theme change |
| src/dataset/products_data.json | Original local product snapshot | Dataset change |
| src/utils/products.js | Different field names ni okate format loki marchutundi | Source schema change |
| src/utils/money.js | Currency display consistent ga unchutundi | Price formatting |
| src/mandatory/Login.jsx | Form validate chesi user ni parent ki pampistundi | Demo login errors |
| src/mandatory/Admin.jsx | Add, edit, delete and search | Product fields or validation |
| src/components/AdminDashboard.jsx | Inventory totals and low stock | Admin overview |
| src/components/UserDashboard.jsx | Search, category, cards and cart count | Product list UI |
| src/components/ProductDetails.jsx | Selected ID ki gallery, reviews and details | Full product view |
| src/components/Cart.jsx | Quantity controls and subtotal | Cart actions |
| src/components/Profile.jsx | Profile and address form | Customer account |
| src/components/Checkout.jsx | Items, delivery choice and total | Order validation |
| src/components/DeliveryMap.jsx | Optional location selection | Map or permission fallback |
| src/components/Payment.jsx | Demo outcome choose chestundi | Success, retry and failure |
| src/components/OrderHistory.jsx | Current user past orders | Receipts and history |
| src/components/OrderTracking.jsx | Order stage display chestundi | Delivery status |
| Matching .css file | Same component design control chestundi | Layout, hover, focus, mobile styles |
| docs/ | Flow, comment index, tests, handoff | Every completed feature |

## 3. One click ni trace cheddam

Example product ID 7, unit price ₹150, stock 2. This is a teaching example.

1. UserDashboard.jsx 13.4.11 lo Add to Cart click chesthe onAddToCart(item) call avutundi.
2. App.jsx 5.1 lo addToCart stock check chesi cart entry {productId: 7, quantity: 1} create chestundi.
3. React re-render tarvata dashboard 6.1 total count 1 ani calculate chestundi. 13.4.10 lo In Cart 1 kanipistundi.
4. Second click quantity 2 avutundi. Cart subtotal ₹300. Third click ni 13.4.2 and parent stock check prevent chestayi.
5. Dashboard 13.4.12 lo View Details click chesthe ID parent ki velthundi. App 6.1 and 6.2 selected product ni find chestayi. Section 9 details page render chestundi.
6. Cart page lo same data chupinchali. Separate cart state create chesthe two pages sync avvavu. Order confirm ayyaka matrame inventory reduce cheyyali.

## 4. Fast debugging

| Symptom | First check |
|---|---|
| Blank screen | F12 → Console → first red error. Missing default export ayithe UserDashboard 15.1 check cheyyi. |
| Admin import failed | src/components/AdminDashboard.jsx nunchi ../mandatory/Admin use cheyyi. |
| map is not a function | JSON array aa, object lo products array aa check cheyyi. |
| Details button does nothing | 13.4.12 → 2.1.1 → App 10 → App 6.1 trace cheyyi. |
| Cart count wrong | productId type, cart quantity and 6.1 reduce check cheyyi. |
| Refresh lo changes poyayi | useState memory lo untundi. Persistence separate feature. |

## 5. Reuse this approach

Any feature ki first input identify cheyyi. Next owner component, event, update and expected output identify cheyyi. Example task manager lo product ID badulu task ID, cart update badulu task completion. Same pattern ni new requirements ki apply cheyyachu.
