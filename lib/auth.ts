import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { database } from "@/lib/database";

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, expected: string) {
  const actual = scryptSync(password, salt, 64);
  const saved = Buffer.from(expected, "hex");
  return saved.length === actual.length && timingSafeEqual(actual, saved);
}

export const hashSessionToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function getUserForSession(token?: string) {
  if (!token) return undefined;
  return database.prepare(`
    SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(hashSessionToken(token), Date.now()) as Record<string, unknown> | undefined;
}

export function gameStateFromRow(row: Record<string, unknown>) {
  return {
    username: row.username,
    accountUuid: row.account_uuid,
    createdAt: row.created_at,
    coins: row.coins,
    emeralds: row.emeralds,
    baseHealthLevel: row.base_health_level ?? 0,
    foodProductionLevel: row.food_production_level ?? 0,
    stage: row.stage,
    wave: row.wave,
    food: row.food,
    unlockedUnits: JSON.parse(String(row.unlocked_units)),
    unitLevels: JSON.parse(String(row.unit_levels)),
    relics: JSON.parse(String(row.relics)),
    totalKills: row.total_kills,
    battlesWon: row.battles_won,
    dungeonsCompleted: row.dungeons_completed,
  };
}