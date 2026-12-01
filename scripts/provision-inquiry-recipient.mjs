import { execFileSync } from "node:child_process";
import { z } from "zod";

// One-time production migration for the email setting entered in Workers Builds.
// Only initialize a missing runtime binding. Its value stays within Cloudflare.
const worker = "laramie-event-rentals-54d8579cbd17";
const key = "INQUIRY_EMAIL_TO";
if (process.env.WORKERS_CI !== "1" || process.env.WORKERS_CI_BRANCH !== "main") {
  process.exit(0);
}
if (process.env.WRANGLER_CI_OVERRIDE_NAME && process.env.WRANGLER_CI_OVERRIDE_NAME !== worker) {
  throw new Error("Unexpected production Worker for inquiry email setup.");
}

const cli = "node_modules/wrangler/bin/wrangler.js";
const target = ["--config", "wrangler.json", "--name", worker];
const existing = execFileSync(
  process.execPath, [cli, "secret", "list", "--format", "json", ...target], { encoding: "utf8" }
);
if (JSON.parse(existing).some(secret => secret.name === key)) {
  console.log("The inquiry recipient secret already exists on the production Worker.");
} else {
  const recipient = z.string().trim().email().safeParse(process.env.INQUIRY_EMAIL_TO);
  if (!recipient.success) throw new Error("Set a valid inquiry recipient in Workers Builds.");
  execFileSync(process.execPath, [cli, "secret", "put", key, ...target], {
    input: recipient.data,
    stdio: ["pipe", "inherit", "inherit"],
  });
}
