import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    open: false,
  },
  // Treat app.js as a plain static asset (not transformed)
  assetsInclude: [],
});
