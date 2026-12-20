import process from 'node:process'
import { defineConfig, envField } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

import sitemap from '@astrojs/sitemap'
import react from '@astrojs/react'
import mdx from '@astrojs/mdx'
// .env is optional: CI and Docker pass real environment variables, which always win.
try {
  process.loadEnvFile()
} catch {
  // no .env file
}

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

      // Public origin of THIS environment (canonical URLs, sitemap, JSON-LD, WhatsApp order links).
      // Local: .env. Deploys: build arg / environment variable. Required: no silent wrong domain.
      SITE_URL: envField.string({
        context: 'client',
        access: 'public',
        url: true,
      }),
    },

    // Fail fast at `astro dev` / `astro build` if CMS_URL, CMS_TOKEN or SITE_URL are missing.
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
  // Old Spanish routes (already shared or indexed) keep working.
  redirects: {
    '/catalogo': '/catalog',
    '/compramos-tu-oro': '/sell-your-gold',
    // Manillas and Tobilleras became subtypes of Pulseras (2026-12-19).
    '/category/manillas': '/category/pulseras/manillas',
    '/category/tobilleras': '/category/pulseras/tobilleras',
  },
  // Same value as the SITE_URL env var, read here because `site` is needed before Astro loads .env.
  site: process.env.SITE_URL,
  // /search is noindex: it only renders in the browser from ?q=.
  integrations: [sitemap({ filter: (page) => !/\/search\/?$/.test(page) }), react(), mdx()],
})
