import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // VITE_SITE_URL lives in .env.local (git-ignored), e.g. https://yoursite.powerappsportals.com
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.VITE_SITE_URL

  return {
    plugins: [vue()],
    server: {
      // Proxy Power Pages Web API calls to the live site to avoid CORS in local dev.
      proxy: siteUrl
        ? {
            '/_api': { target: siteUrl, changeOrigin: true, secure: true },
            '/_layout': { target: siteUrl, changeOrigin: true, secure: true },
          }
        : undefined,
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        output: {
          // Fixed naming so powerpages.config.json bundleFilePatterns can match stale bundles.
          entryFileNames: 'assets/index-[hash].js',
          chunkFileNames: 'assets/chunk-[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
      },
    },
  }
})
