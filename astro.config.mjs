// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import markdoc from "@astrojs/markdoc";

// https://astro.build/config
export default defineConfig({
  // Dr. Ahmed Mostafa Medical Website
  site: "https://drahmedmostafa.com",
  prefetch: true,
  trailingSlash: "never",

  // i18n configuration for Arabic and English
  i18n: {
    defaultLocale: "en",
    locales: ["en", "ar"],
    routing: {
      prefixDefaultLocale: true,
    },
  },

  integrations: [
    react(),
    markdoc(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  // Static output for Cloudflare Pages
  output: "static",
  adapter: cloudflare(),
});
