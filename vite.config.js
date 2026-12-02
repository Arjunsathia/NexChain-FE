import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";

/** Fills __SITE_URL__ in index.html (share-preview meta tags need absolute URLs).
    Set VITE_SITE_URL to the live origin, e.g. https://nexchain.example.com */
const siteUrl = (url) => ({
  name: "nexchain-site-url",
  transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", url),
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const origin = (env.VITE_SITE_URL || "").replace(/\/+$/, "");
  if (mode === "production" && !origin) {
    console.warn("[nexchain] VITE_SITE_URL is not set: share previews (og:image) will use relative URLs.");
  }
  return {
  plugins: [tailwindcss(), react(), siteUrl(origin)],
  esbuild: {
    // Strip debug logging but keep console.error/warn so production failures are visible
    pure: ["console.log", "console.debug", "console.info"],
    drop: ["debugger"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    headers: {
      // Prevent Chrome from disk-caching dev modules (avoids 304 ERR_CACHE_READ_FAILURE on Windows/OneDrive)
      "Cache-Control": "no-store",
    },
    proxy: {
      '/api/coingecko': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/coingecko/, ''),
      }
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          // Chart libraries are left to load with the pages that use them
          "vendor-utils": [
            "axios",
            "@tanstack/react-query",
          ],
          "vendor-icons": ["lucide-react"],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{js,jsx}"],
    setupFiles: ["src/__tests__/setup.js"],
    restoreMocks: true,
  },
  };
});
