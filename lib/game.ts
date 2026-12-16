export type UnitId = "trooper" | "ranger" | "tank";

export type GameState = {
  username: string;
  accountUuid: string;
  createdAt: string;
  coins: number;
  emeralds: number;
  baseHealthLevel: number;
  foodProductionLevel: number;
  stage: number;
  wave: number;
  food: number;
  unlockedUnits: UnitId[];
  unitLevels: Record<UnitId, number>;
  relics: Record<UnitId, string>;
  totalKills: number;
  battlesWon: number;
  dungeonsCompleted: number;
};

export const UNITS: Record<UnitId, { name: string; cost: number; damage: number; health: number; unlock: number; icon: string }> = {
  trooper: { name: "Soldier", cost: 50, damage: 12, health: 80, unlock: 0, icon: "⚔" },
  ranger: { name: "Grenadier", cost: 85, damage: 23, health: 52, unlock: 320, icon: "➶" },
  tank: { name: "Flame Thrower", cost: 145, damage: 34, health: 190, unlock: 680, icon: "⬟" },
};

export const baseHealthForLevel = (level: number) => 162 + level * 40;
export const foodProductionForLevel = (level: number) => Number((2.22 + level * 0.25).toFixed(2));
export const baseHealthUpgradeCost = (level: number) => Math.round(163_000 * 1.65 ** level);
export const foodProductionUpgradeCost = (level: number) => Math.round(225_000_000 * 1.6 ** level);

export function compactCoins(value: number) {
  const tiers = [{ threshold: 1_000_000_000, suffix: "b" }, { threshold: 1_000_000, suffix: "m" }, { threshold: 1_000, suffix: "k" }];
  const tier = tiers.find(({ threshold }) => value >= threshold);
  if (!tier) return String(value);
  const amount = Math.round((value / tier.threshold) * 10) / 10;
  return `${Number.isInteger(amount) ? amount : amount.toFixed(1)}${tier.suffix}`;
}

export const WAVE_NAMES = ["FIRST CONTACT", "THE ADVANCE", "HOLD THE LINE", "LAST STAND"];

export function enemyCount(stage: number, wave: number) {
  return 5 + stage * 2 + wave * 3;
}