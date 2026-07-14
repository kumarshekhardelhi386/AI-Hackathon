import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load all env vars for the current mode so we can use them in the config
  // (import.meta.env is not available inside vite.config.js)
  const env = loadEnv(mode, process.cwd(), '');

  // Derive the backend origin from VITE_API_URL.
  // e.g. VITE_API_URL=http://localhost:5000/api  →  http://localhost:5000
  const apiUrl        = env.VITE_API_URL || 'http://localhost:5000/api';
  const backendOrigin = new URL(apiUrl).origin;   // strips path, keeps host:port

  return {
    plugins: [react()],

    resolve: {
      // '@/' maps to 'src/' — mirrors jsconfig.json paths
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      port: 5173,
      // Dev proxy: forward /api requests to the Express backend.
      // Target is derived from VITE_API_URL — no hardcoded URLs here.
      proxy: {
        '/api': {
          target:       backendOrigin,
          changeOrigin: true,
        },
      },
    },

    build: {
      outDir:    'dist',
      sourcemap: false,
    },
  };
});
