import { MISSIONS } from "../data/missions";
import { REGIONS } from "../data/regions";
import type { SaveData } from "../systems/SaveManager";
import type { Mission, RegionId } from "../types";

export const XP_PER_LEVEL = 500;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

const RANKS = [
  [1, "Penyelamat Pemula"], [3, "Kadet Siaga"], [5, "Penyelamat Muda"], [7, "Penyelamat Terampil"],
  [9, "Kapten Penyelamat"], [12, "Komandan Nusantara"],
] as const;
export const rankOf = (xp: number) => [...RANKS].reverse().find(([lv]) => levelOf(xp) >= lv)![1];

export const isDone = (s: SaveData, id: string) => !!s.missions[id];
export function isUnlocked(s: SaveData, m: Mission) {
  if (s.settings.teacher) return true;
  const i = MISSIONS.findIndex((x) => x.id === m.id);
  return i === 0 || isDone(s, MISSIONS[i - 1].id);
}
export const missionsOf = (r: RegionId) => MISSIONS.filter((m) => m.region === r);
export const regionUnlocked = (s: SaveData, r: RegionId) => isUnlocked(s, missionsOf(r)[0]);
export const regionDone = (s: SaveData, r: RegionId) => missionsOf(r).every((m) => isDone(s, m.id));
export const totalStars = (s: SaveData) => Object.values(s.missions).reduce((a, m) => a + m.stars, 0);
export const completedCount = (s: SaveData) => Object.keys(s.missions).length;
export const nextMission = (s: SaveData) => MISSIONS.find((m) => !isDone(s, m.id) && isUnlocked(s, m));

export function finalTitle(score: number) {
  if (score >= 90) return "Komandan Penyelamat Nusantara";
  if (score >= 75) return "Ahli Penanggulangan Bencana";
  if (score >= 60) return "Penyelamat Terampil";
  return "Taruna Penyelamat";
}

export interface Achievement { id: string; icon: string; name: string; desc: string; got: (s: SaveData) => boolean }
export const BADGES: Achievement[] = [
  ...REGIONS.map((r) => ({ id: r.id, icon: r.icon, name: r.badge, desc: `Selesaikan semua misi ${r.name}`, got: (s: SaveData) => regionDone(s, r.id) })),
  { id: "nusantara", icon: "🏅", name: "Pahlawan Nusantara", desc: "Selesaikan Operasi Nusantara Bersatu", got: (s) => isDone(s, "final") },
];
export const ACHIEVEMENTS: Achievement[] = [
  { id: "first", icon: "🚀", name: "Langkah Pertama", desc: "Selesaikan 1 misi", got: (s) => completedCount(s) >= 1 },
  { id: "six", icon: "🧭", name: "Penjelajah", desc: "Selesaikan 6 misi", got: (s) => completedCount(s) >= 6 },
  { id: "perfect", icon: "💯", name: "Nilai Sempurna", desc: "Raih skor 100 pada satu misi", got: (s) => Object.values(s.missions).some((m) => m.score === 100) },
  { id: "stars", icon: "⭐", name: "Kolektor Bintang", desc: "Kumpulkan 30 bintang", got: (s) => totalStars(s) >= 30 },
  { id: "rich", icon: "🪙", name: "Tabungan Siaga", desc: "Miliki 500 koin", got: (s) => s.coins >= 500 },
  { id: "lv", icon: "🎖️", name: "Naik Pangkat", desc: "Capai level 5", got: (s) => levelOf(s.xp) >= 5 },
];

/** Catat hasil misi. XP & koin hanya diberikan untuk peningkatan agar tidak bisa "diulang-ulang". */
export function completeMission(s: SaveData, m: Mission, score: number) {
  const stars = score >= 90 ? 3 : score >= 70 ? 2 : 1;
  const xp = Math.round(m.reward.xp * (0.5 + score / 200));
  const coins = Math.round(m.reward.coins * (0.5 + score / 200));
  const prev = s.missions[m.id];
  const gainXp = Math.max(0, xp - (prev?.xp ?? 0));
  const gainCoins = Math.max(0, coins - (prev?.coins ?? 0));
  const before = BADGES.filter((b) => b.got(s)).map((b) => b.id);
  const next: SaveData = {
    ...s,
    xp: s.xp + gainXp,
    coins: s.coins + gainCoins,
    checkpoint: null,
    missions: {
      ...s.missions,
      [m.id]: {
        stars: Math.max(stars, prev?.stars ?? 0), score: Math.max(score, prev?.score ?? 0),
        xp: Math.max(xp, prev?.xp ?? 0), coins: Math.max(coins, prev?.coins ?? 0), times: (prev?.times ?? 0) + 1,
      },
    },
  };
  const newBadges = BADGES.filter((b) => b.got(next) && !before.includes(b.id));
  return { next, stars, gainXp, gainCoins, newBadges, levelUp: levelOf(next.xp) > levelOf(s.xp) };
}
