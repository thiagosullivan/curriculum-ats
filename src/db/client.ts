// src/db/client.ts
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

function ensureDatabaseDirectory(dbPath: string): void {
  const directory = path.dirname(dbPath);
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
}

function createConnection() {
  const { DATABASE_PATH } = getEnv();
  ensureDatabaseDirectory(DATABASE_PATH);

  const sqlite = new Database(DATABASE_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  return drizzle(sqlite, { schema });
}

type DatabaseClient = ReturnType<typeof createConnection>;

const globalForDb = globalThis as unknown as {
  db?: DatabaseClient;
};

export const db: DatabaseClient = globalForDb.db ?? createConnection();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}

export { schema };
