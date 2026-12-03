import { defineConfig, envField } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

import sitemap from '@astrojs/sitemap'
import react from '@astrojs/react'
import mdx from '@astrojs/mdx'
export default defineConfig({
  // Full SSG: HTML is generated at build time. CMS publish → rebuild (no runtime fetch).
  output: 'static',
  env: {
    schema: {
      // Build-time only (astro:env/server). Never shipped to the browser.
      CMS_URL: envField.string({
        context: 'server',
        access: 'secret',
      }),

      // Read-only Content API token (Strapi → Settings → API Tokens). Required for builds.
      CMS_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        min: 1,
      }),

      // true = in-memory mock catalog and default site settings; no Strapi calls.
      // Defaults to true while Strapi is on standby (product schemas undefined, prod CMS returns
      // 400 "Invalid key Portada"). Set CMS_MOCK=false once the CMS schema is deployed.
      // CMS_URL / CMS_TOKEN are still validated: use placeholders locally.
      CMS_MOCK: envField.boolean({
        context: 'server',
        access: 'public',
        default: true,
      }),

      // Optional. Instagram Business/Creator token for the home reels (build-time fetch).
      INSTAGRAM_ACCESS_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },

    // Fail fast at `astro dev` / `astro build` if CMS_URL or CMS_TOKEN are missing.
    validateSecrets: true,
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['react', 'react-dom', 'zustand'],
    },
    build: {
      cssMinify: true,
      sourcemap: false,
      target: 'es2022',
    },
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  // Keep HTML-aware whitespace: Astro 7's default ('jsx') drops spaces between inline elements.
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
    assets: '_astro',
  },
  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  // Test host (Dokploy). Draft later: https://invictusjoyas.com
  site: 'https://invictus.arbelaeznicolas.dev',
  integrations: [sitemap(), react(), mdx()],
})
