# Snowy Range Party Co.

Source for [snowyrangeparty.com](https://snowyrangeparty.com/). The homepage and rental tabs live in `app/`. The availability form posts to `app/api/inquiries/route.ts` and stores inquiries in Cloudflare D1.

## Local development

Use Node 22.13 or newer. Run `npm ci`, `npm run db:local`, then `npm run dev`. Local development uses a local database.

## Cloudflare

The existing Worker and D1 binding are configured in `wrangler.json`. In Workers Builds, use the repository root, the production branch `main`, and the default deploy command `npx wrangler deploy`. Wrangler runs the Vite build on a fresh checkout. The optional Cloudflare build command may be left empty. Run `npx wrangler d1 migrations apply DB --remote` when a release includes new database migrations.

To check a release locally, run `npx wrangler deploy --dry-run` from a fresh checkout.

## Inquiry notifications

Onboard the site domain for Cloudflare Email Sending, verify the owner's destination address, and set the Worker's secret `INQUIRY_EMAIL_TO` to that address. The Worker sends from `inquiries@snowyrangeparty.com`. Replying to a notification addresses the customer.

Each new inquiry and its pending notification are stored atomically by a D1 trigger. The Worker attempts delivery after saving and retries pending messages every five minutes with backoff. The queue starts with new submissions when this feature is installed.
