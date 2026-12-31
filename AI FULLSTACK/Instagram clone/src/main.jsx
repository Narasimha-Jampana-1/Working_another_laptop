// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React StrictMode and DOM root renderer kosam
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// 1.2 Global design system CSS files kosam
import "./styles/variables.css";
import "./styles/global.css";
import "./styles/responsive.css";

// 1.3 Root App component kosam
import App from "./App";


// ==========================================
// 2. DATASET VERSION SYNC
// ==========================================

// 2.1 Online media dataset update ki old cached keys refresh chestundi
const DATASET_VERSION = "v2-online";
if (window.localStorage.getItem("snr_dataset_version") !== DATASET_VERSION) {
    ["snr_users", "snr_posts", "snr_stories", "snr_videos"].forEach((k) =>
        window.localStorage.removeItem(k)
    );
    window.localStorage.setItem("snr_dataset_version", DATASET_VERSION);
}


// ==========================================
// 3. APPLICATION MOUNT
// ==========================================

// 3.1 HTML #root element lo React app mount chestundi
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);
