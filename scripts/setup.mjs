// Creates the schema and seeds enough event history that the avatar update times out.
// Usage: npm run setup            (uses DATABASE_URL_UNPOOLED or DATABASE_URL from .env.local)
//        npm run setup -- --reset (only puts the six profiles back to "no photo")
import { readFileSync, existsSync } from "node:fs";
import pg from "pg";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("No DATABASE_URL. Run `neon link` first, or export DATABASE_URL.");
  process.exit(1);
}

const TARGET_ROWS = 16_000_000;
const CHUNK = 1_000_000;

const connectionString = new URL(url);
connectionString.searchParams.set("sslmode", "verify-full");
const client = new pg.Client({ connectionString: connectionString.toString() });
await client.connect();
const sql = (file) => client.query(readFileSync(new URL(`../db/${file}`, import.meta.url), "utf8"));

if (process.argv.includes("--reset")) {
  await sql("reset.sql");
  console.log("profiles reset");
  await client.end();
  process.exit(0);
}

await sql("001_profiles.sql");
await sql("002_avatar_change_counter.sql");
console.log("schema ready");

// A 1M-row insert can outlast a default statement_timeout.
await client.query("SET statement_timeout = 0");
const { rows } = await client.query("SELECT count(*)::bigint AS n FROM profile_events");
let have = Number(rows[0].n);
while (have < TARGET_ROWS) {
  const n = Math.min(CHUNK, TARGET_ROWS - have);
  await client.query(
    `INSERT INTO profile_events (profile_id, kind, created_at)
     SELECT 'user-' || (g % 250000),
            (ARRAY['viewed', 'followed', 'avatar_changed', 'renamed'])[1 + g % 4],
            now() - (g % 31536000) * interval '1 second'
       FROM generate_series($1::bigint, $2::bigint) AS g`,
    [have + 1, have + n],
  );
  have += n;
  console.log(`seeded ${have.toLocaleString()} / ${TARGET_ROWS.toLocaleString()} events`);
}

await client.query("VACUUM ANALYZE profile_events");
const plan = await client.query(
  "EXPLAIN (ANALYZE, FORMAT JSON) SELECT count(*) FROM profile_events WHERE profile_id = 'ada' AND kind = 'avatar_changed'",
);
const ms = plan.rows[0]["QUERY PLAN"][0]["Execution Time"];
console.log(`done. counting one profile's avatar changes takes ${Math.round(ms)} ms (onupload allows 500 ms)`);
await client.end();
