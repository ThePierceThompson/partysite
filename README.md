# Snowy Range Party Co.

Source for [snowyrangeparty.com](https://snowyrangeparty.com/). The homepage and rental tabs live in `app/`. The availability form posts to `app/api/inquiries/route.ts` and stores inquiries in Cloudflare D1.

## Local development

Use Node 22.13 or newer. Run `npm ci`, `npm run db:local`, then `npm run dev`. Local development uses a local database.

## Cloudflare

The existing Worker and D1 binding are configured in `wrangler.json`. In Workers Builds, use the repository root, `main` as the production branch, `npm run build` as the build command, and `npx wrangler deploy` as the deploy command. Vite generates the Worker bundle and asset configuration. Run `npx wrangler d1 migrations apply DB --remote` when a release includes new database migrations.

To check a release locally, run `npm run build` followed by `npx wrangler deploy --dry-run`.
