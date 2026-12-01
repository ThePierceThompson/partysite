import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export function getDb(database: D1Database = env.DB) {
  if (!database) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Check the DB binding in wrangler.json."
    );
  }

  return drizzle(database, { schema });
}
