import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

dotenv.config({ override: true });

const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const isProd =
  process.argv.includes("--prod") ||
  process.env.NODE_ENV === "production" ||
  process.env.CONTEXT === "production" ||
  Boolean(process.env.NETLIFY && !process.env.NETLIFY_DEV);

function createPoolAndDb(connStr: string) {
  const isLocalhost =
    connStr.includes("localhost") || connStr.includes("127.0.0.1");
  const nextPool = new pg.Pool({
    connectionString: connStr,
    max: isServerless ? 2 : 10,
    idleTimeoutMillis: isServerless ? 10000 : 30000,
    ssl: isLocalhost ? false : { rejectUnauthorized: false },
  });
  const nextDb = drizzle(nextPool, { schema });
  return { pool: nextPool, db: nextDb };
}

const initialUrl = process.env.DATABASE_URL;
if (!initialUrl) {
  throw new Error(
    "DATABASE_URL belum diatur. Isi DATABASE_URL di file .env (Neon atau Supabase PostgreSQL)."
  );
}

let currentUrl = initialUrl;
let state = createPoolAndDb(currentUrl);

// Watch .env in development so saving a rotated DATABASE_URL hot-swaps the Postgres pool
if (!isProd && !isServerless) {
  const envPath = path.resolve(process.cwd(), ".env");
  fs.watchFile(envPath, { persistent: false, interval: 1000 }, () => {
    dotenv.config({ path: envPath, override: true });
    const nextUrl = process.env.DATABASE_URL;
    if (nextUrl && nextUrl !== currentUrl) {
      const oldPool = state.pool;
      currentUrl = nextUrl;
      state = createPoolAndDb(nextUrl);
      oldPool.end().catch(() => {});
      console.log("DATABASE_URL di .env berubah — pool koneksi database diperbarui.");
    }
  });
}

export const pool = new Proxy({} as pg.Pool, {
  get(_target, prop, receiver) {
    const val = Reflect.get(state.pool, prop, receiver);
    return typeof val === "function" ? val.bind(state.pool) : val;
  },
});

export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop, receiver) {
    const val = Reflect.get(state.db, prop, receiver);
    return typeof val === "function" ? val.bind(state.db) : val;
  },
});
