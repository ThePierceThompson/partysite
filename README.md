# Snowy Range Party Co.

Source for [snowyrangeparty.com](https://snowyrangeparty.com/). The homepage and rental tabs live in `app/`. The availability form posts to `app/api/inquiries/route.ts` and stores inquiries in Cloudflare D1.

## Local development

Use Node 22.13 or newer. Run `npm ci`, `npm run db:local`, then `npm run dev`. Local development uses a local database.

## Cloudflare

The existing Worker and D1 binding are configured in `wrangler.json`. In Workers Builds, use the repository root, the production branch `main`, and the default deploy command `npx wrangler deploy`. Wrangler runs the Vite build on a fresh checkout. The optional Cloudflare build command may be left empty. Run `npx wrangler d1 migrations apply DB --remote` when a release includes new database migrations.

To check a release locally, run `npx wrangler deploy --dry-run` from a fresh checkout.
