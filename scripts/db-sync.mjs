// Runs before `next build` (see package.json "build"). Creates/updates the Supabase tables
// from prisma/schema.prisma so a fresh deploy needs no manual `prisma db push`.
// Skipped when no DB url is set (e.g. a preview build without secrets); it never deletes data.
import { spawnSync } from "node:child_process";

if (!process.env.DIRECT_URL && !process.env.DATABASE_URL) {
  console.warn("[db-sync] DATABASE_URL not set — skipping table sync.");
  process.exit(0);
}
const r = spawnSync("npx", ["prisma", "db", "push", "--skip-generate"], { stdio: "inherit", shell: process.platform === "win32" });
if (r.status !== 0) {
  console.error("\n[db-sync] FAILED to sync tables. Check DATABASE_URL (use the Supabase *Session pooler* string, password URL-encoded). Continuing the build; run `npm run db:push` once the URL is fixed.\n");
}
process.exit(0);
