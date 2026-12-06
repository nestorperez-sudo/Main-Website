import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the browser talks only to Vite (http://localhost:5173);
// Vite forwards every /api request to Express, so there is a single origin
// and the API needs no CORS.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
