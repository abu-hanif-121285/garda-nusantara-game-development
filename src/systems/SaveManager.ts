import type { Gender } from "../types";

export interface MissionRecord { stars: number; score: number; xp: number; coins: number; times: number }
export interface Checkpoint { missionId: string; step: number; done: string[]; mistakes: number }
export interface Settings {
  quality: "low" | "medium" | "high";
  music: number;
  sfx: number;
  muted: boolean;
  teacher: boolean;
  fps: boolean;
  sensitivity: number;
}
export interface SaveData {
  version: 1;
  character: Gender;
  chosenCharacter: boolean;
  helmet: string;
  helmets: string[];
  xp: number;
  coins: number;
  missions: Record<string, MissionRecord>;
  checkpoint: Checkpoint | null;
  settings: Settings;
}

const KEY = "garda-nusantara-save-v1";
const isTouch = () => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

export const defaultSave = (): SaveData => ({
  version: 1,
  character: "l",
  chosenCharacter: false,
  helmet: "#f26b1d",
  helmets: ["#f26b1d"],
  xp: 0,
  coins: 0,
  missions: {},
  checkpoint: null,
  settings: { quality: isTouch() ? "medium" : "high", music: 0.5, sfx: 0.8, muted: false, teacher: false, fps: false, sensitivity: 1 },
});

export function loadSave(): SaveData {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const data = JSON.parse(raw) as Partial<SaveData>;
    return { ...base, ...data, settings: { ...base.settings, ...data.settings }, missions: data.missions ?? {} };
  } catch {
    return base;
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* penyimpanan tidak tersedia (mode privat) — game tetap berjalan */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}
