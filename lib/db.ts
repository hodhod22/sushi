import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import { migrateStore } from "./migrate";
import { createSeed } from "./seed";
import type { StoreData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");
const STORE_ID = "main";

let queue: Promise<unknown> = Promise.resolve();
let sqlClient: ReturnType<typeof postgres> | null = null;
let schemaReady: Promise<void> | null = null;

function enqueue<T>(work: () => Promise<T>) {
  const run = queue.then(work, work);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function usingPostgres() {
  return Boolean(databaseUrl());
}

function sql() {
  const url = databaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL saknas");
  }
  if (!sqlClient) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    sqlClient = postgres(url, {
      ssl: local ? false : "require",
      max: 1,
      prepare: false,
    });
  }
  return sqlClient;
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql()`
        CREATE TABLE IF NOT EXISTS koyo_store (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  await schemaReady;
}

async function readFileStore(): Promise<StoreData> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const data = JSON.parse(raw) as StoreData;
    if (migrateStore(data)) {
      await writeFileStore(data);
    }
    return data;
  } catch {
    const seed = await createSeed();
    migrateStore(seed);
    await writeFileStore(seed);
    return seed;
  }
}

async function writeFileStore(data: StoreData) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

async function readPostgresStore(): Promise<StoreData> {
  await ensureSchema();
  const rows = await sql()<{ data: StoreData }[]>`
    SELECT data FROM koyo_store WHERE id = ${STORE_ID}
  `;
  if (!rows.length) {
    const seed = await createSeed();
    migrateStore(seed);
    await sql()`
      INSERT INTO koyo_store (id, data)
      VALUES (${STORE_ID}, ${sql().json(seed)})
      ON CONFLICT (id) DO NOTHING
    `;
    return seed;
  }
  const data = rows[0].data;
  if (migrateStore(data)) {
    await writePostgresStore(data);
  }
  return data;
}

async function writePostgresStore(data: StoreData) {
  await ensureSchema();
  await sql()`
    INSERT INTO koyo_store (id, data, updated_at)
    VALUES (${STORE_ID}, ${sql().json(data)}, now())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = now()
  `;
}

async function readStore(): Promise<StoreData> {
  if (usingPostgres()) return readPostgresStore();
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL saknas. Koppla Postgres/Neon i Vercel.");
  }
  return readFileStore();
}

async function writeStore(data: StoreData) {
  if (usingPostgres()) {
    await writePostgresStore(data);
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL saknas. Koppla Postgres/Neon i Vercel.");
  }
  await writeFileStore(data);
}

export async function getStore() {
  return enqueue(() => readStore());
}

export async function updateStore(mutator: (data: StoreData) => void | Promise<void>) {
  return enqueue(async () => {
    if (usingPostgres()) {
      await ensureSchema();
      return sql().begin(async (tx) => {
        const rows = await tx<{ data: StoreData }[]>`
          SELECT data FROM koyo_store WHERE id = ${STORE_ID} FOR UPDATE
        `;
        let data = rows[0]?.data;
        if (!data) {
          data = await createSeed();
        } else {
          migrateStore(data);
        }
        await mutator(data);
        await tx`
          INSERT INTO koyo_store (id, data, updated_at)
          VALUES (${STORE_ID}, ${tx.json(data)}, now())
          ON CONFLICT (id) DO UPDATE
          SET data = EXCLUDED.data, updated_at = now()
        `;
        return data;
      });
    }

    const data = await readStore();
    await mutator(data);
    await writeStore(data);
    return data;
  });
}

export function publicUser(user: StoreData["users"][number]) {
  const {
    passwordHash: _passwordHash,
    googleId: _googleId,
    deviceId: _deviceId,
    ...safe
  } = user;
  return safe;
}
