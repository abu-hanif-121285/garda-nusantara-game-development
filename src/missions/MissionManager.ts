import { NPC_POS, type World } from "../environments/worlds";
import { NPCS } from "../characters/models";
import type { Mission, NpcId, Pos, Step } from "../types";

export interface Interactable {
  id: string;
  x: number;
  z: number;
  r: number;
  label: string;
  kind: "npc" | "item" | "panel" | "door";
  npc?: NpcId;
  index?: number;
  required: boolean;
}

export const key = (step: number, i: number) => `${step}:${i}`;

export function stepTotal(s: Step) {
  if (s.t === "collect") return s.items.length;
  if (s.t === "observe") return s.points.length;
  if (s.t === "act") return s.targets.length;
  if (s.t === "rescue") return s.victims.length;
  return 1;
}
export const stepDone = (done: Set<string>, step: number, s: Step) => Array.from({ length: stepTotal(s) }, (_, i) => done.has(key(step, i))).filter(Boolean).length;

const ACT_VERB = { bersih: "Bersihkan", tanam: "Tanam", padam: "Padamkan", pasang: "Pasang" } as const;

/** Daftar objek yang bisa diinteraksi pada tahap misi saat ini. */
export function getInteractables(m: Mission, step: number, done: Set<string>, world: World, openDoors: Set<string>): Interactable[] {
  const list: Interactable[] = [];
  const s = m.steps[step];
  const push = (pos: Pos, i: number, kind: Interactable["kind"], label: string, r = 2) =>
    list.push({ id: key(step, i), x: pos[0], z: pos[1], r, label, kind, index: i, required: true });
  if (s) {
    if (s.t === "collect") s.items.forEach((it, i) => !done.has(key(step, i)) && push(it.pos, i, "item", `Ambil ${it.label}`));
    if (s.t === "observe") s.points.forEach((it, i) => !done.has(key(step, i)) && push(it.pos, i, "item", `Amati: ${it.label}`, 2.3));
    if (s.t === "act") s.targets.forEach((it, i) => !done.has(key(step, i)) && push(it.pos, i, "item", `${ACT_VERB[s.kind]}: ${it.label}`, 2.2));
    if (s.t === "rescue") s.victims.forEach((v, i) => !done.has(key(step, i)) && push(v.pos, i, "item", `Tolong ${v.name}`, 2.3));
    if (s.t === "choose" || s.t === "sequence" || s.t === "match") push(s.pos, 0, "panel", s.title, 2.4);
  }
  (Object.keys(NPC_POS) as NpcId[]).forEach((n) => {
    const required = s?.t === "talk" && s.npc === n;
    list.push({ id: `npc:${n}`, x: NPC_POS[n][0], z: NPC_POS[n][1], r: 2.4, label: `Bicara dengan ${NPCS[n].name}`, kind: "npc", npc: n, required });
  });
  world.doors.forEach((d) => list.push({ id: `door:${d.id}`, x: d.x, z: d.z, r: 2, label: openDoors.has(d.id) ? "Tutup pintu" : "Buka pintu", kind: "door", required: false }));
  return list;
}

/** Titik tujuan untuk penunjuk arah, minimap, dan penanda 3D. */
export function getGoals(m: Mission, step: number, done: Set<string>): Pos[] {
  const s = m.steps[step];
  if (!s) return [];
  const open = (pos: Pos[]) => pos.filter((_, i) => !done.has(key(step, i)));
  if (s.t === "talk") return [NPC_POS[s.npc]];
  if (s.t === "collect") return open(s.items.map((i) => i.pos));
  if (s.t === "observe") return open(s.points.map((i) => i.pos));
  if (s.t === "act") return open(s.targets.map((i) => i.pos));
  if (s.t === "rescue") {
    const rest = open(s.victims.map((v) => v.pos));
    return rest.length ? rest : [s.safe];
  }
  return [s.pos];
}
