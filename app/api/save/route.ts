import { NextRequest, NextResponse } from "next/server";
import { getUserForSession, gameStateFromRow } from "@/lib/auth";
import { database } from "@/lib/database";
import type { UnitId } from "@/lib/game";

export const runtime = "nodejs";

const unitIds: UnitId[] = ["trooper", "ranger", "tank"];
const bounded = (value: unknown, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.floor(value as number))) : fallback;

export async function POST(request: NextRequest) {
  const user = getUserForSession(request.cookies.get("ww_session")?.value);
  if (!user) return NextResponse.json({ error: "Sign in to save progress." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid save." }, { status: 400 });

  const unlocked = Array.isArray(body.unlockedUnits)
    ? [...new Set(body.unlockedUnits.filter((id: unknown): id is UnitId => unitIds.includes(id as UnitId)))].filter((id) => id === "trooper" || JSON.parse(String(user.unlocked_units)).includes(id))
    : JSON.parse(String(user.unlocked_units)) as UnitId[];
  const currentLevels = JSON.parse(String(user.unit_levels)) as Record<UnitId, number>;
  const currentRelics = JSON.parse(String(user.relics)) as Record<UnitId, string>;
  const levels = Object.fromEntries(unitIds.map((id) => [id, bounded(body.unitLevels?.[id], currentLevels[id], 99, currentLevels[id])])) as Record<UnitId, number>;
  const relics = Object.fromEntries(unitIds.map((id) => [id, typeof body.relics?.[id] === "string" ? body.relics[id].slice(0, 24) : currentRelics[id]])) as Record<UnitId, string>;
  const baseHealthLevel = bounded(body.baseHealthLevel, Number(user.base_health_level ?? 0), 999, Number(user.base_health_level ?? 0));
  const foodProductionLevel = bounded(body.foodProductionLevel, Number(user.food_production_level ?? 0), 999, Number(user.food_production_level ?? 0));

  database.prepare(`UPDATE users SET
    coins = ?, emeralds = ?, stage = ?, wave = ?, food = ?, unlocked_units = ?, unit_levels = ?, relics = ?,
    total_kills = ?, battles_won = ?, dungeons_completed = ?, base_health_level = ?, food_production_level = ? WHERE id = ?
  `).run(
    bounded(body.coins, 0, 9999999999999, Number(user.coins)),
    bounded(body.emeralds, 0, 99999999, Number(user.emeralds)),
    bounded(body.stage, 1, 99999, Number(user.stage)),
    bounded(body.wave, 1, 4, Number(user.wave)),
    bounded(body.food, 0, 999999, Number(user.food)),
    JSON.stringify(unlocked), JSON.stringify(levels), JSON.stringify(relics),
    bounded(body.totalKills, 0, 99999999, Number(user.total_kills)),
    bounded(body.battlesWon, 0, 99999999, Number(user.battles_won)),
    bounded(body.dungeonsCompleted, 0, 99999999, Number(user.dungeons_completed)), baseHealthLevel, foodProductionLevel, user.id,
  );
  const saved = database.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as Record<string, unknown>;
  return NextResponse.json({ user: gameStateFromRow(saved) });
}