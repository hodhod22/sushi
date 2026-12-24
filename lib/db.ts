import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { migrateStore } from "./migrate";
import { createSeed } from "./seed";
import type { StoreData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(work: () => Promise<T>) {
  const run = queue.then(work, work);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readStore(): Promise<StoreData> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const data = JSON.parse(raw) as StoreData;
    if (migrateStore(data)) {
      await writeStore(data);
    }
    return data;
  } catch {
    const seed = await createSeed();
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function writeStore(data: StoreData) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getStore() {
  return enqueue(() => readStore());
}

export async function updateStore(mutator: (data: StoreData) => void | Promise<void>) {
  return enqueue(async () => {
    const data = await readStore();
    await mutator(data);
    await writeStore(data);
    return data;
  });
}

export function publicUser(user: StoreData["users"][number]) {
  const { passwordHash: _passwordHash, googleId: _googleId, ...safe } = user;
  return safe;
}
