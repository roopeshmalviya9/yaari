import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(__dirname, '..', 'data', 'yaari.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    init();
  }
  return db;
}

function init(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS registered_users (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone_number TEXT NOT NULL UNIQUE,
      registered_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_phone_number ON registered_users(phone_number);
  `);
}
