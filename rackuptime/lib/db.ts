import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import { seedIfEmpty } from "./seed";

type GlobalDb = typeof globalThis & { __rackuptimeDb?: DatabaseSync };

export function getDataDir(): string {
  const configured = process.env.DATA_DIR?.trim();
  return configured
    ? path.resolve(configured)
    : path.join(process.cwd(), "data");
}

export function getDbPath(): string {
  return path.join(getDataDir(), "rackuptime.db");
}

export function getUploadDir(): string {
  return path.join(getDataDir(), "uploads");
}

function adoptLegacyDatabase() {
  const dataDir = getDataDir();
  const dbPath = getDbPath();
  const legacyPath = path.join(dataDir, "floorops.db");
  if (fs.existsSync(dbPath) || !fs.existsSync(legacyPath)) return;
  for (const suffix of ["", "-wal", "-shm"]) {
    const from = `${legacyPath}${suffix}`;
    const to = `${dbPath}${suffix}`;
    if (fs.existsSync(from)) fs.renameSync(from, to);
  }
}

function migrate(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS gyms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS zones (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS machines (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
      zone_id TEXT NOT NULL REFERENCES zones(id),
      name TEXT NOT NULL,
      asset_tag TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Strength',
      manufacturer TEXT NOT NULL DEFAULT '',
      model TEXT NOT NULL DEFAULT '',
      serial TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'operational',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS work_orders (
      id TEXT PRIMARY KEY,
      machine_id TEXT NOT NULL REFERENCES machines(id) ON DELETE CASCADE,
      gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      photo_path TEXT,
      reporter_name TEXT NOT NULL DEFAULT '',
      reporter_role TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      priority TEXT NOT NULL DEFAULT 'medium',
      technician_notes TEXT NOT NULL DEFAULT '',
      parts_used TEXT NOT NULL DEFAULT '',
      repair_cost REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS pm_tasks (
      id TEXT PRIMARY KEY,
      gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
      machine_id TEXT REFERENCES machines(id) ON DELETE CASCADE,
      zone_id TEXT REFERENCES zones(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      cadence TEXT NOT NULL,
      interval_days INTEGER NOT NULL,
      next_due TEXT NOT NULL,
      last_completed TEXT
    );

    CREATE TABLE IF NOT EXISTS pm_completions (
      id TEXT PRIMARY KEY,
      pm_task_id TEXT NOT NULL REFERENCES pm_tasks(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_machines_gym ON machines(gym_id);
    CREATE INDEX IF NOT EXISTS idx_work_orders_gym ON work_orders(gym_id);
    CREATE INDEX IF NOT EXISTS idx_work_orders_machine ON work_orders(machine_id);
    CREATE INDEX IF NOT EXISTS idx_pm_gym ON pm_tasks(gym_id);
  `);
  // Machine reference photos (added later): migrate databases created before this column existed.
  try {
    db.exec("ALTER TABLE machines ADD COLUMN photo_path TEXT");
  } catch {
    // Column already exists.
  }
}

export function getDb(): DatabaseSync {
  const globalDb = globalThis as GlobalDb;
  if (globalDb.__rackuptimeDb) return globalDb.__rackuptimeDb;

  const dataDir = getDataDir();
  const uploadDir = getUploadDir();
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.accessSync(dataDir, fs.constants.W_OK);
  adoptLegacyDatabase();
  const db = new DatabaseSync(getDbPath());
  migrate(db);
  seedIfEmpty(db);
  globalDb.__rackuptimeDb = db;
  return db;
}

export function resetAndSeed() {
  const globalDb = globalThis as GlobalDb;
  if (globalDb.__rackuptimeDb) {
    globalDb.__rackuptimeDb.close();
    globalDb.__rackuptimeDb = undefined;
  }
  const dataDir = getDataDir();
  for (const file of [
    "rackuptime.db",
    "rackuptime.db-wal",
    "rackuptime.db-shm",
    "floorops.db",
    "floorops.db-wal",
    "floorops.db-shm",
  ]) {
    const full = path.join(dataDir, file);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  }
  const uploadDir = getUploadDir();
  if (fs.existsSync(uploadDir)) {
    for (const name of fs.readdirSync(uploadDir)) {
      fs.unlinkSync(path.join(uploadDir, name));
    }
  }
  return getDb();
}
