import { attachDatabasePool } from "@neon/functions";
import { Pool } from "pg";

function connectionString() {
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}

// application_name shows up in the `app` field of Postgres log lines,
// which is how a database error gets tied back to the function that caused it.
export function createPool(applicationName: string) {
  const pool = new Pool({
    connectionString: connectionString(),
    max: 5,
    application_name: applicationName,
  });
  attachDatabasePool(pool);
  return pool;
}
