import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/coy.db');

export function createDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);

  // Enforce foreign keys and WAL mode for durable concurrent reads/writes
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  initializeSchema(db);
  return db;
}

export function runInTransaction(db, fn) {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // Ignore rollback errors if connection already rolled back
    }
    throw err;
  }
}

export function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL CHECK (age >= 18 AND age <= 100),
      photo TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      interests TEXT NOT NULL,
      is_current_user INTEGER NOT NULL DEFAULT 0 CHECK (is_current_user IN (0, 1)),
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS swipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      swiper_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      action TEXT NOT NULL CHECK (action IN ('like', 'pass')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (swiper_id) REFERENCES profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (target_id) REFERENCES profiles(id) ON DELETE CASCADE,
      CHECK (swiper_id != target_id),
      UNIQUE (swiper_id, target_id)
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_a_id TEXT NOT NULL,
      user_b_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_a_id) REFERENCES profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (user_b_id) REFERENCES profiles(id) ON DELETE CASCADE,
      CHECK (user_a_id < user_b_id),
      UNIQUE (user_a_id, user_b_id)
    );

    CREATE INDEX IF NOT EXISTS idx_profiles_current_user_order
      ON profiles (is_current_user, sort_order, id);

    CREATE INDEX IF NOT EXISTS idx_swipes_swiper_target
      ON swipes (swiper_id, target_id);

    CREATE INDEX IF NOT EXISTS idx_swipes_target_action
      ON swipes (target_id, action);

    CREATE INDEX IF NOT EXISTS idx_matches_user_a
      ON matches (user_a_id);

    CREATE INDEX IF NOT EXISTS idx_matches_user_b
      ON matches (user_b_id);
  `);
}
