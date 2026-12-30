export type RegionId = "banjir" | "gempa" | "gunung" | "longsor" | "tsunami" | "hutan" | "final";
export type Pos = [number, number];
export type NpcId = "komandan" | "petugas" | "kades" | "guru" | "anak" | "warga";
export type Gender = "l" | "p";
export type VictimKind = "anakL" | "anakP" | "ibu" | "bapak" | "nenek" | "kakek";

export interface Line { who: NpcId | "saya" | "radio"; text: string }
export interface Point { pos: Pos; label: string; fact: string }
export interface Option { label: string; ok: boolean; why: string }
export type ActKind = "bersih" | "tanam" | "padam" | "pasang";

export type Step =
  | { t: "talk"; text: string; npc: NpcId; lines: Line[] }
  | { t: "collect"; text: string; items: Point[] }
  | { t: "observe"; text: string; points: Point[] }
  | { t: "rescue"; text: string; victims: { pos: Pos; name: string; kind: VictimKind; say: string }[]; safe: Pos; safeName: string }
  | { t: "choose"; text: string; pos: Pos; title: string; situation: string; options: Option[] }
  | { t: "sequence"; text: string; pos: Pos; title: string; items: string[]; why: string }
  | { t: "match"; text: string; pos: Pos; title: string; pairs: [string, string][]; why: string }
  | { t: "act"; text: string; kind: ActKind; targets: Point[] }
  | { t: "drill"; text: string; pos: Pos; label: string; seconds: number; why: string };

export type Question =
  | { type: "pg" | "situasi"; q: string; options: string[]; answer: number; why: string }
  | { type: "bs"; q: string; answer: boolean; why: string }
  | { type: "cocok"; q: string; pairs: [string, string][]; why: string }
  | { type: "urut"; q: string; items: string[]; why: string };

export interface Mission {
  id: string;
  region: RegionId;
  num: number;
  name: string;
  desc: string;
  briefing: string;
  material: { title: string; text: string }[];
  goals: string[];
  steps: Step[];
  quiz: Question[];
  reflection: string;
  reward: { xp: number; coins: number };
}
