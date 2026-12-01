import { execFileSync } from "node:child_process";

// Apply pending D1 migrations before Workers Builds activates new code on main.
if (process.env.WORKERS_CI === "1" && process.env.WORKERS_CI_BRANCH === "main") {
  execFileSync(process.execPath, [
    "node_modules/wrangler/bin/wrangler.js", "d1", "migrations", "apply",
    "DB", "--remote", "--config", "wrangler.json",
  ], { stdio: "inherit" });
}
