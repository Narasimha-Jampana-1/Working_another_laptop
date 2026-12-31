// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Vite configuration helper kosam
import { defineConfig } from "vite";

// 1.2 React plugin kosam
import react from "@vitejs/plugin-react";

// ==========================================
// 2. VITE & VITEST CONFIGURATION
// ==========================================

// 2.1 Application build and test config export chestundi
export default defineConfig({
  // 2.1.1 React JSX support kosam plugin add chestundi
  plugins: [react()],

  // 2.1.2 Vitest browser-like DOM testing environment kosam
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./tests/setup.js"
  }
});
