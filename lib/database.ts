import "server-only";
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const dataDirectory = join(process.cwd(), "data");
mkdirSync(dataDirectory, { recursive: true });

const globalDatabase = globalThis as typeof globalThis & { warriorsDatabase?: Database.Database };

export const database = globalDatabase.warriorsDatabase ?? new Database(join(dataDirectory, "game.sqlite"));
globalDatabase.warriorsDatabase = database;
database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = ON");
database.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_uuid TEXT,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    coins INTEGER NOT NULL DEFAULT 300,
    emeralds INTEGER NOT NULL DEFAULT 12,
    base_health_level INTEGER NOT NULL DEFAULT 0,
    food_production_level INTEGER NOT NULL DEFAULT 0,
    stage INTEGER NOT NULL DEFAULT 1,
    wave INTEGER NOT NULL DEFAULT 1,
    food INTEGER NOT NULL DEFAULT 300,
    unlocked_units TEXT NOT NULL DEFAULT '["trooper"]',
    unit_levels TEXT NOT NULL DEFAULT '{"trooper":1,"ranger":1,"tank":1}',
    relics TEXT NOT NULL DEFAULT '{"trooper":"Ember","ranger":"None","tank":"None"}',
    total_kills INTEGER NOT NULL DEFAULT 0,
    battles_won INTEGER NOT NULL DEFAULT 0,
    dungeons_completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`);

const userColumns = database.pragma("table_info(users)") as Array<{ name: string }>;
if (!userColumns.some((column) => column.name === "account_uuid")) {
  database.exec("ALTER TABLE users ADD COLUMN account_uuid TEXT");
}
if (!userColumns.some((column) => column.name === "base_health_level")) {
  database.exec("ALTER TABLE users ADD COLUMN base_health_level INTEGER NOT NULL DEFAULT 0");
}
if (!userColumns.some((column) => column.name === "food_production_level")) {
  database.exec("ALTER TABLE users ADD COLUMN food_production_level INTEGER NOT NULL DEFAULT 0");
}

const usersMissingUuid = database.prepare("SELECT id FROM users WHERE account_uuid IS NULL OR account_uuid = ''").all() as Array<{ id: number }>;
const setAccountUuid = database.prepare("UPDATE users SET account_uuid = ? WHERE id = ?");
for (const user of usersMissingUuid) setAccountUuid.run(randomUUID(), user.id);
database.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_account_uuid ON users(account_uuid)");