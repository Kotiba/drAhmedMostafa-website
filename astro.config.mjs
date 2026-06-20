// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import markdoc from "@astrojs/markdoc";

// https://astro.build/config
export default defineConfig({
  // Dr. Ahmed Mostafa Medical Website
  site: "https://drahmedmostafa.com",
  prefetch: true,
  trailingSlash: "never",

  // i18n configuration for Arabic and English.
  // Arabic-first: Arabic is the default locale, served unprefixed at the root
  // (`/`); English is served under `/en`. Keep in sync with src/i18n/config.ts.
  i18n: {
    defaultLocale: "ar",
    locales: ["en", "ar"],
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    react(),
    markdoc(),
  ],

  vite: {
    // JSDoc cast: @tailwindcss/vite's Plugin type doesn't line up with the Vite
    // types Astro bundles, but it's functionally correct.
    plugins: /** @type {any} */ ([tailwindcss()]),
  },

  // Fully static site — deploy the `dist/` output directly to Cloudflare Pages
  // (no adapter needed). Images are optimized with sharp at build time and
  // served as static files under /_astro. Adding the Cloudflare SSR adapter
  // here builds an unnecessary _worker.js and breaks static asset serving.
  output: "static",
});
