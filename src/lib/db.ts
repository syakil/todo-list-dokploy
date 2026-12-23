import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export interface Todo {
  id: number;
  title: string;
  completed: number;
  created_at: string;
}

const dbPath =
  process.env.DATABASE_PATH || path.join(process.cwd(), "data", "todos.db");

// Ensure the directory exists (important for /app/data volume mount in Dokploy)
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const globalForDb = globalThis as unknown as {
  sqliteDb?: Database.Database;
};

function createDb(): Database.Database {
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  return db;
}

export const db = globalForDb.sqliteDb ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.sqliteDb = db;
}
