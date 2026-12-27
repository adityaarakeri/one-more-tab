import { defineConfig } from 'astro/config';

// SITE_URL wins if you want to pin a custom domain. Vercel sets its own address at build time.
// Link previews need a full address, so there is always a fallback.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL || (host ? `https://${host}` : 'https://one-more-tab.aditya005.workers.dev'),
});
