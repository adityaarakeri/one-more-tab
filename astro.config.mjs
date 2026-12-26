import { defineConfig } from 'astro/config';

// Vercel sets this at build time. SITE_URL wins if you want to pin a custom domain.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL || (host ? `https://${host}` : undefined),
});
