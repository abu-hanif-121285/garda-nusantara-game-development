import type { Interactable } from "../missions/MissionManager";

/** Objek terdekat dalam jangkauan; target misi diprioritaskan. */
export function findNearest(list: Interactable[], x: number, z: number) {
  let best: Interactable | null = null;
  let score = Infinity;
  for (const it of list) {
    const d = Math.hypot(it.x - x, it.z - z);
    if (d > it.r) continue;
    const s = d - (it.required ? 10 : 0);
    if (s < score) { best = it; score = s; }
  }
  return best;
}
