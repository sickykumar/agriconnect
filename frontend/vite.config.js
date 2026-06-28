// vite.config.js
// This sets up Vite (the tool that runs and builds our React app).

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // the frontend runs on http://localhost:5173
  },
});
