import type * as THREE from "three";
import { Builder } from "../utils/geo";
import { MISSIONS } from "../data/missions";
import type { NpcId, Pos, RegionId, Step } from "../types";

export interface Collider { x: number; z: number; hw: number; hd: number; h: number }
export interface DoorDef { id: string; x: number; z: number; w: number }
export interface Roof { geo: THREE.BufferGeometry; x: number; z: number; hw: number; hd: number }
export interface Sign { pos: [number, number, number]; text: string; w: number }
export interface World {
  geometry: THREE.BufferGeometry;
  colliders: Collider[];
  doors: DoorDef[];
  roofs: Roof[];
  signs: Sign[];
  flames: [number, number, number, number][]; // x,y,z,skala
  water: { y: number; x: number; z: number; w: number; d: number; color: string; wade: boolean }[];
  hasEvacHill: boolean;
}

export const BOUNDS = { minX: -31, maxX: 33, minZ: -21.5, maxZ: 33 };
export const SPAWN: Pos = [0, 26];
export const NPC_POS: Record<NpcId, Pos> = { komandan: [-9, 18.5], petugas: [12, 22], kades: [-12, 9.5], guru: [14, 11], anak: [18.5, 11], warga: [-5, -5] };

function stepPositions(s: Step): Pos[] {
  if (s.t === "collect") return s.items.map((i) => i.pos);
  if (s.t === "observe") return s.points.map((i) => i.pos);
  if (s.t === "act") return s.targets.map((i) => i.pos);
  if (s.t === "rescue") return [...s.victims.map((v) => v.pos), s.safe];
  if (s.t === "talk") return [NPC_POS[s.npc]];
  return [s.pos];
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function buildWorld(region: RegionId): World {
  const b = new Builder();
  const colliders: Collider[] = [];
  const doors: DoorDef[] = [];
  const roofs: Roof[] = [];
  const signs: Sign[] = [];
  const flames: World["flames"] = [];
  const water: World["water"] = [];
  const rand = rng(region.length * 977 + region.charCodeAt(0) * 131);
  const hill = region === "tsunami" || region === "final";
  const col = (x: number, z: number, hw: number, hd: number, h: number) => colliders.push({ x, z, hw, hd, h });

  const roofShape = (rb: Builder, w: number, d: number, y: number, color: string) => {
    // atap pelana dari dua bidang miring
    const rise = d * 0.26;
    const slope = Math.hypot(d / 2 + 0.45, rise);
    const ang = Math.atan2(rise, d / 2 + 0.45);
    rb.box(w + 0.8, 0.16, slope, color, 0, y + rise / 2, (d / 2 + 0.45) / 2, ang);
    rb.box(w + 0.8, 0.16, slope, color, 0, y + rise / 2, -(d / 2 + 0.45) / 2, -ang);
    rb.box(w + 0.9, 0.16, 0.3, "#6e2a1e", 0, y + rise + 0.05, 0);
    for (const sx of [-w / 2 + 0.05, w / 2 - 0.05])
      for (let i = 0; i < 4; i++) rb.box(0.1, rise / 4, d * (1 - (i + 0.5) / 4.3), "#e9dcc0", sx, y + (i + 0.5) * (rise / 4) - 0.05, 0);
  };

  const house = (x: number, z: number, wall: string, roof: string, damaged = false) => {
    b.at(x, 0, z, 0, () => {
      b.box(5, 2.7, 4.6, wall, 0, 1.35, 0);
      b.box(5.2, 0.45, 4.8, "#8b8478", 0, 0.22, 0);
      b.box(1.1, 1.9, 0.1, "#7a4b2a", 0, 1.2, 2.33);
      b.ball(0.07, "#e8c14a", 0.35, 1.15, 2.42);
      for (const wx of [-1.6, 1.6]) {
        b.box(1.05, 0.95, 0.08, "#ffffff", wx, 1.65, 2.32);
        b.box(0.9, 0.8, 0.1, "#5da9d6", wx, 1.65, 2.33);
        b.box(0.06, 0.8, 0.12, "#ffffff", wx, 1.65, 2.34);
      }
      b.at(0, damaged ? -0.1 : 0, 0, 0, () => roofShape(b, 5, 4.6, 2.7, roof));
      if (damaged) {
        b.box(0.08, 1.6, 0.05, "#333333", -0.9, 1.7, 2.35, 0, 0, 0.6);
        b.box(0.08, 1.0, 0.05, "#333333", -0.5, 1.2, 2.36, 0, 0, -0.7);
        for (let i = 0; i < 5; i++) b.rock(0.25 + rand() * 0.2, "#9b8f82", -3 + rand(), 0.2, 2 + rand());
      }
    });
    col(x, z, 2.6, 2.4, 4.2);
  };

  const block = (x: number, z: number, floors: number, color: string, tilt = 0) => {
    b.at(x, 0, z, 0, () => {
      const h = floors * 2;
      b.box(5.2, h, 4.6, color, 0, h / 2, 0, 0, 0, tilt);
      for (let f = 0; f < floors; f++)
        for (const wx of [-1.6, 0, 1.6]) b.box(0.9, 1, 0.1, f % 2 && wx === 0 ? "#2e3b4c" : "#6fb6dd", wx - Math.sin(tilt) * f * 2, f * 2 + 1.1, 2.33, 0, 0, tilt);
      b.box(5.5, 0.3, 4.9, "#5b6270", -Math.sin(tilt) * h * 0.5, h + 0.1, 0, 0, 0, tilt);
      if (tilt) for (let i = 0; i < 9; i++) b.rock(0.3 + rand() * 0.35, "#8d8a86", -3.4 + rand() * 2, 0.25, 1.5 + rand() * 1.6);
    });
    col(x, z, 2.6, 2.4, floors * 2);
  };

  const hollow = (cx: number, cz: number, w: number, d: number, side: 1 | -1, wall: string, roof: string, doorId: string, label: string) => {
    const hw = w / 2, hd = d / 2, H = 3, th = 0.3, gap = 2.2;
    const wallBox = (x: number, z: number, ww: number, dd: number) => {
      b.box(ww, H, dd, wall, x, H / 2, z);
      b.box(ww + 0.04, 0.5, dd + 0.04, "#1f4a7c", x, 0.25, z);
      col(x, z, ww / 2, dd / 2, H);
    };
    wallBox(cx, cz - side * hd, w, th);
    wallBox(cx - hw, cz, th, d);
    wallBox(cx + hw, cz, th, d);
    const seg = (w - gap) / 2;
    wallBox(cx - gap / 2 - seg / 2, cz + side * hd, seg, th);
    wallBox(cx + gap / 2 + seg / 2, cz + side * hd, seg, th);
    b.box(gap, 0.5, th, wall, cx, H - 0.25, cz + side * hd);
    b.box(w, 0.08, d, "#c9a878", cx, 0.04, cz);
    for (const sx of [-1, 1]) for (const fz of [1, -1]) {
      b.box(1.2, 0.9, 0.08, "#7ec8ee", cx + sx * (gap / 2 + seg / 2), 1.75, cz + fz * (hd + 0.14));
    }
    doors.push({ id: doorId, x: cx, z: cz + side * hd, w: gap });
    const rb = new Builder();
    rb.at(cx, 0, cz, 0, () => roofShape(rb, w, d, H, roof));
    roofs.push({ geo: rb.build(), x: cx, z: cz, hw, hd });
    signs.push({ pos: [cx, 3.1, cz + side * (hd + 0.7)], text: label, w: 4.5 });
  };

  const palm = (x: number, z: number, s = 1) => {
    b.at(x, 0, z, rand() * 6, () => {
      for (let i = 0; i < 5; i++) b.cyl(0.14 - i * 0.012, 0.18 - i * 0.012, 1, "#8a6a45", i * i * 0.025, 0.5 + i * 0.95, 0, 7, 0, 0, -i * 0.045);
      for (let i = 0; i < 7; i++)
        b.at(0.55, 4.95, 0, (i / 7) * Math.PI * 2, () => b.cone(0.42, 2.3, i % 2 ? "#2f8f3e" : "#3fa34a", 1.0, -0.2, 0, 4, 0, 0, -Math.PI / 2 - 0.28));
      b.ball(0.2, "#6b4a24", 0.45, 4.75, 0.15);
    }, s);
    col(x, z, 0.25, 0.25, 5);
  };
  const tree = (x: number, z: number, s = 1, burnt = false) => {
    b.at(x, 0, z, rand() * 6, () => {
      b.cyl(0.18, 0.28, 2, burnt ? "#2b2320" : "#6f4e32", 0, 1, 0, 7);
      if (burnt) {
        b.cyl(0.05, 0.09, 1.1, "#2b2320", 0.35, 2, 0, 5, 0, 0, -0.8);
        b.cyl(0.05, 0.09, 0.9, "#2b2320", -0.3, 2.3, 0, 5, 0, 0, 0.8);
      } else {
        const g = ["#2e7d32", "#388e3c", "#43a047", "#2f6f2f"][Math.floor(rand() * 4)];
        b.ball(1.25, g, 0, 2.7, 0, 1, 0.85, 1, 9);
        b.ball(0.85, g, 0.7, 2.35, 0.2, 1, 1, 1, 8);
        b.ball(0.9, g, -0.55, 2.45, -0.4, 1, 1, 1, 8);
        b.ball(0.75, "#4caf50", 0.1, 3.5, 0, 1, 1, 1, 8);
      }
    }, s);
    col(x, z, 0.35 * s, 0.35 * s, 4);
  };
  const pole = (x: number, z: number, tilt = 0) => {
    b.cyl(0.09, 0.12, 5, "#6b6f78", x, 2.5, z, 6, 0, 0, tilt);
    b.box(1.2, 0.08, 0.08, "#555a63", x - Math.sin(tilt) * 2.3, 4.8, z, 0, 0, tilt);
    col(x, z, 0.15, 0.15, 5);
  };
  const tower = (x: number, z: number, label: string) => {
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) b.cyl(0.08, 0.1, 6, "#c0392b", x + dx * 0.8, 3, z + dz * 0.8, 6, -dz * 0.08, 0, dx * 0.08);
    b.box(2, 0.2, 2, "#e5e7eb", x, 6, z);
    b.cone(0.5, 0.9, "#f26b1d", x - 0.6, 6.7, z, 10, 0, 0, Math.PI / 2);
    b.cone(0.5, 0.9, "#f26b1d", x + 0.6, 6.7, z, 10, 0, 0, -Math.PI / 2);
    b.cone(1.5, 0.8, "#14305c", x, 7.8, z, 4, 0, Math.PI / 4);
    col(x, z, 0.9, 0.9, 6);
    signs.push({ pos: [x, 5.3, z + 1.2], text: label, w: 3.4 });
  };

  // ——— Tanah & jalan ———
  const groundColor = { banjir: "#5f8c4b", gempa: "#93906f", gunung: "#6a7250", longsor: "#568543", tsunami: "#e0ca89", hutan: "#54803c", final: "#619a4a" }[region];
  b.box(90, 1, 60, groundColor, 0, -0.5, 7);
  const road = region === "tsunami" ? "#b9a47a" : "#666a72";
  b.box(5, 0.06, 56, road, 0, 0.0, 6);
  b.box(66, 0.06, 4, road, 0, 0.005, 16);
  for (let z = -20; z < 33; z += 3) b.box(0.18, 0.07, 1.4, "#f3f4f6", 0, 0.01, z);
  b.box(14, 0.07, 10, "#b9b2a3", -12, 0.012, 22); // pelataran posko
  for (let i = 0; i < 140; i++) {
    const x = -33 + rand() * 66, z = -21 + rand() * 54;
    if (Math.abs(x) < 3.5 || Math.abs(z - 16) < 3) continue;
    if (region === "tsunami") b.ball(0.08 + rand() * 0.1, "#f7eccb", x, 0.02, z, 1, 0.4, 1, 6);
    else b.cone(0.14, 0.3 + rand() * 0.25, rand() > 0.5 ? "#4c8a35" : "#79a84a", x, 0.15, z, 4);
  }

  if (region === "longsor")
    for (const [x, z, r] of [[1, 10, 1.1], [-1.2, -4, 0.8], [8, 16.5, 1.3], [-20, 15.5, 1], [0.8, 21, 0.7]]) b.cyl(r, r, 0.02, "#7fa3bd", x, 0.045, z, 16);

  // ——— Bangunan utama ———
  hollow(-12, 24, 8, 6, -1, "#f4f1e8", "#14305c", "posko", "POS KOMANDO GARDA");
  b.box(2.4, 0.9, 1.2, "#8a5a33", -13.5, 0.45, 25.2).box(1.8, 0.05, 0.9, "#a9dcf5", -13.5, 0.93, 25.2);
  col(-13.5, 25.2, 1.2, 0.6, 0.95);
  b.box(1.6, 1.9, 0.5, "#c0392b", -8.8, 0.95, 26.3);
  col(-8.8, 26.3, 0.8, 0.25, 1.9);

  hollow(16, 6, 10, 6, 1, "#fbf3dc", "#b83b2b", "sekolah", "SD TUNAS BANGSA");
  b.box(3.4, 1.4, 0.1, "#1f5b45", 16, 1.8, 3.22);
  for (const dx of [-3, 0, 3]) {
    b.box(1.2, 0.1, 0.7, "#a9713f", 16 + dx, 0.75, 5.4).box(0.1, 0.7, 0.1, "#555", 16 + dx - 0.5, 0.35, 5.4).box(0.1, 0.7, 0.1, "#555", 16 + dx + 0.5, 0.35, 5.4);
    col(16 + dx, 5.4, 0.6, 0.35, 0.8);
  }
  // tiang bendera Merah Putih
  const flag = (x: number, z: number) => {
    b.cyl(0.06, 0.08, 6, "#d1d5db", x, 3, z, 8).box(1.7, 0.55, 0.05, "#d71920", x + 0.9, 5.65, z).box(1.7, 0.55, 0.05, "#ffffff", x + 0.9, 5.1, z);
    col(x, z, 0.12, 0.12, 6);
  };
  flag(23, 4);
  flag(-6.5, 23);

  // balai desa (pendopo)
  for (const px of [-20, -12]) for (const pz of [1, 7]) {
    b.cyl(0.18, 0.2, 3, "#7a4b2a", px, 1.5, pz, 8);
    col(px, pz, 0.22, 0.22, 3);
  }
  b.box(9, 0.1, 7, "#c9b48e", -16, 0.03, 4);
  b.cone(6.4, 2, "#a4472c", -16, 4, 4, 4, 0, Math.PI / 4);
  signs.push({ pos: [-16, 2.9, 7.4], text: "BALAI DESA", w: 3.2 });

  // tenda posko pengungsian
  for (const px of [10.6, 17.4]) for (const pz of [21, 26]) {
    b.cyl(0.08, 0.08, 3, "#d1d5db", px, 1.5, pz, 6);
    col(px, pz, 0.12, 0.12, 3);
  }
  b.cone(5, 1.5, "#f26b1d", 14, 3.7, 23.5, 4, 0, Math.PI / 4);
  b.box(6.9, 0.3, 5.1, "#e25c10", 14, 2.95, 23.5);
  b.box(1.6, 0.35, 0.8, "#2e8bd1", 15.8, 0.3, 24.8).box(1.6, 0.35, 0.8, "#2e8bd1", 13.6, 0.3, 24.8);
  signs.push({ pos: [14, 3.05, 20.7], text: "POSKO PENGUNGSIAN", w: 4.4 });

  // ——— Rumah penduduk ———
  const lots: [number, number, string, string][] = [
    [-22, -10, "#f6e7c1", "#b5432c"], [-8, -10, "#cfe6d8", "#9c3a25"], [8, -12, "#f3d0b5", "#2f5d8c"],
    [22, -10, "#e8e0f0", "#b5432c"], [-24, 14, "#fdf2d0", "#8c3322"], [24, 20, "#d7ecf5", "#b5432c"],
  ];
  lots.forEach(([x, z, w, r], i) => {
    if (hill && i === 5) return;
    if (region === "gempa" && (i === 0 || i === 3 || i === 2)) block(x, z, i === 2 ? 3 : 4, i === 3 ? "#d9c3a0" : "#c9ccd3", i === 0 ? 0.07 : 0);
    else house(x, z, w, r, region === "gempa");
  });
  pole(-3.6, 8, region === "gempa" ? 0.06 : 0);
  pole(3.6, -12);
  pole(20.5, -1.5, region === "gempa" || region === "longsor" ? 0.22 : 0);
  pole(3.6, 30);

  // rambu evakuasi
  for (const [x, z] of [[3.4, 19.4], [21.5, 14]] as Pos[]) {
    b.cyl(0.06, 0.06, 2, "#9ca3af", x, 1, z, 6).box(1.3, 0.7, 0.08, "#138a4b", x, 2.2, z).box(0.6, 0.12, 0.1, "#ffffff", x - 0.1, 2.2, z).cone(0.18, 0.3, "#ffffff", x + 0.33, 2.2, z, 3, 0, 0, -Math.PI / 2);
    col(x, z, 0.12, 0.12, 2);
  }

  // ——— Ciri khas wilayah ———
  const mountain = (x: number, z: number, r: number, h: number, c: string) => b.cone(r, h, c, x, h / 2 - 1, z, 12);
  for (let i = 0; i < 9; i++) mountain(-72 + i * 18 + rand() * 6, -68 - rand() * 14, 14 + rand() * 8, 12 + rand() * 12, region === "gunung" ? "#58524a" : i % 2 ? "#4b7a63" : "#5f8f72");

  if (region === "banjir" || region === "longsor" || region === "hutan" || region === "final" || region === "gempa") {
    if (region !== "gempa") {
      water.push({ y: 0.06, x: 0, z: -27.5, w: 90, d: 8, color: region === "banjir" ? "#8b7048" : "#3d8fbf", wade: false });
      for (let x = -32; x <= 32; x += 2.6) b.rock(0.4 + rand() * 0.3, "#8d8a80", x, 0.1, -23);
      b.box(5.4, 0.3, 9.4, "#8a5a33", 0, 0.1, -27.5);
      for (const sx of [-2.6, 2.6]) b.box(0.15, 0.9, 9.4, "#a06b3d", sx, 0.6, -27.5);
    }
  }

  if (region === "banjir") {
    water.push({ y: 0.3, x: 0, z: -4, w: 76, d: 37, color: "#5b8598", wade: true });
    // garis peringatan tinggi air
    b.box(0.3, 2.2, 0.3, "#e5e7eb", -3, 1.1, -19).box(0.34, 0.25, 0.34, "#facc15", -3, 0.55, -19).box(0.34, 0.25, 0.34, "#dc2626", -3, 1.3, -19);
    col(-3, -19, 0.2, 0.2, 2.2);
    for (let i = 0; i < 14; i++) b.box(0.3 + rand() * 0.6, 0.12, 0.2, rand() > 0.5 ? "#7a5a35" : "#e5e7eb", -30 + rand() * 60, 0.32, -18 + rand() * 30, 0, rand() * 3);
    // perahu karet
    b.at(-4.5, 0.35, 11, 0.5, () => {
      for (const sx of [-0.8, 0.8]) b.cyl(0.32, 0.32, 3, "#f26b1d", sx, 0, 0, 10, Math.PI / 2);
      b.cyl(0.32, 0.32, 1.6, "#f26b1d", 0, 0, 1.5, 10, 0, 0, Math.PI / 2);
      b.box(1.4, 0.12, 2.8, "#20242c", 0, -0.1, 0);
    });
    col(-4.5, 11, 1.2, 1.4, 0.6);
  }
  if (region === "gempa") {
    for (const [x, z, a] of [[-2, -6, 0.5], [0, -4, -0.6], [1.5, -3, 0.8], [-1, 8, 0.3], [1, 10, -0.7], [-6, 16, 1.2], [-4, 15.5, 1.9]] as [number, number, number][]) {
      let px = x, pz = z;
      for (let i = 0; i < 7; i++) {
        const dir = a + (i % 2 ? 0.75 : -0.6);
        const len = 0.65;
        b.box(0.16 - i * 0.015, 0.07, len + 0.08, "#2a241f", px + (Math.sin(dir) * len) / 2, 0.02, pz + (Math.cos(dir) * len) / 2, 0, dir);
        if (i === 3) b.box(0.06, 0.07, 0.8, "#2a241f", px + 0.3, 0.02, pz, 0, dir + 1.3);
        px += Math.sin(dir) * len;
        pz += Math.cos(dir) * len;
      }
    }
    for (let i = 0; i < 26; i++) b.rock(0.15 + rand() * 0.3, "#8e867c", -28 + rand() * 56, 0.12, -21 + rand() * 4);
    for (const x of [-30, -18, -4, 10, 26]) block(x, -30, 3 + Math.floor(rand() * 3), ["#bfc6cf", "#d8b894", "#b9c9b0"][Math.floor(rand() * 3)], rand() > 0.6 ? 0.1 : 0);
  }
  if (region === "gempa" || region === "final") {
    // meja latihan perlindungan
    b.at(6, 0, 14, 0, () => {
      b.box(2.2, 0.14, 1.4, "#a9713f", 0, 1.25, 0);
      for (const [x, z] of [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]]) b.box(0.12, 1.2, 0.12, "#6f4a2a", x, 0.6, z);
    });
  }
  if (region === "gunung") {
    b.cone(30, 28, "#4a3f38", 0, 13, -58, 20);
    b.cyl(4.6, 6.8, 2.2, "#ff6a1a", 0, 25.3, -58, 20);
    for (const [x, a] of [[-4, 0.6], [2, -0.4], [6, -0.85]]) b.box(1.1, 15, 0.6, "#ff5a14", x, 19.5, -49 + Math.abs(x) * 0.1, -0.82, 0, a * 0.5);
    flames.push([-2.5, 26, -56, 6], [2.5, 26, -58, 7], [0, 27, -60, 8]);
    tower(-22, -18, "POS PENGAMATAN");
    for (let i = 0; i < 90; i++) b.ball(0.5 + rand(), "#77716d", -32 + rand() * 64, -0.3, -22 + rand() * 50, 1.4, 0.18, 1.4, 7);
  }
  if (region === "longsor") {
    b.box(90, 2, 30, "#4f8a3c", 0, 5.6, -45, 0.45);
    b.box(17, 2.1, 26, "#8a5a36", -6, 5.75, -44.5, 0.45, 0.08);
    for (let i = 0; i < 70; i++) b.rock(0.4 + rand() * 1.1, rand() > 0.5 ? "#7b6a58" : "#96704c", -14 + rand() * 18, 0.4 + rand() * 1.5, -32 - rand() * 3);
    for (let i = 0; i < 60; i++) {
      const x = -40 + rand() * 80, dz = rand() * 22 - 11;
      if (x > -16 && x < 4) continue;
      b.cone(1.2, 3, "#2f6b2f", x, 7.7 - dz * 0.48, -45 + dz, 7);
    }
  }
  if (region === "tsunami") {
    water.push({ y: 0.08, x: 0, z: -60, w: 160, d: 74, color: "#1d8fc2", wade: false });
    for (let x = -10; x <= 10; x += 2.2) {
      const z = -21.5 - rand() * 2;
      b.cyl(0.05, 0.08, 0.9, "#6f4e32", x - 0.2, 0.4, z, 5, 0, 0, 0.3).cyl(0.05, 0.08, 0.9, "#6f4e32", x + 0.2, 0.4, z, 5, 0, 0, -0.3);
      b.ball(0.8, "#2f7d45", x, 1.2, z, 1, 0.7, 1, 8);
    }
    for (const [x, z] of [[-24, -27], [14, -29], [22, -25]]) b.box(1.4, 0.7, 4, "#2563a8", x, 0.35, z).box(1.5, 0.15, 4.1, "#f4f4f4", x, 0.72, z).cyl(0.06, 0.06, 2.6, "#6f4e32", x, 2, z);
    b.box(3, 0.3, 12, "#8a5a33", -16, 0.2, -28);
    b.cyl(1.2, 1.8, 3, "#f4f4f4", 34, 1.5, -22).cyl(1, 1.2, 3, "#d62828", 34, 4.5, -22).cyl(0.85, 1, 3, "#f4f4f4", 34, 7.5, -22).cone(1.3, 1.2, "#d62828", 34, 9.6, -22);
    tower(-22, -18, "SIRENE TSUNAMI");
  }
  if (hill) {
    // bukit evakuasi bertangga
    b.box(11, 1, 10, "#4f8f3e", 28.5, 0.5, 27).box(11.1, 0.12, 10.1, "#66a84f", 28.5, 0.96, 27);
    col(28.5, 27, 5.5, 5, 1);
    b.box(1.5, 0.5, 9, "#b9a27d", 22.25, 0.25, 27);
    col(22.25, 27, 0.75, 4.5, 0.5);
    b.box(9, 0.5, 1.5, "#b9a27d", 28.5, 0.25, 21.25);
    col(28.5, 21.25, 4.5, 0.75, 0.5);
    signs.push({ pos: [28, 4.2, 28], text: "BUKIT EVAKUASI ▲", w: 4.4 });
    b.cyl(0.08, 0.08, 3.2, "#9ca3af", 28, 2.6, 30);
    col(28, 30, 0.15, 0.15, 4);
  }
  if (region === "hutan") {
    for (let i = 0; i < 90; i++) tree(-50 + rand() * 100, -33 - rand() * 22, 1 + rand() * 0.6, rand() > 0.55);
    for (let i = 0; i < 16; i++) flames.push([-38 + rand() * 76, 0, -33 - rand() * 12, 1.4 + rand() * 1.8]);
    for (let i = 0; i < 25; i++) b.ball(1 + rand() * 1.5, "#2d2723", -28 + rand() * 56, -0.02, -21 + rand() * 6, 1.3, 0.03, 1.3, 8);
    tower(29, -17, "POS PEMANTAUAN");
  }

  // ——— Vegetasi (hindari titik misi) ———
  const busy: Pos[] = [...Object.values(NPC_POS), SPAWN];
  MISSIONS.filter((m) => m.region === region).forEach((m) => m.steps.forEach((s) => busy.push(...stepPositions(s))));
  const free = (x: number, z: number) =>
    Math.abs(x) > 4 && Math.abs(z - 16) > 3.5 && !busy.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 3.2) &&
    !colliders.some((c) => Math.abs(c.x - x) < c.hw + 1.8 && Math.abs(c.z - z) < c.hd + 1.8) &&
    !(x > -22 && x < -8 && z > 0 && z < 9) && !(x > -18 && x < -6 && z > 18 && z < 30) && !(x > 9 && x < 24 && z > 1 && z < 28) && !(hill && x > 20 && z > 18);
  const target = region === "hutan" ? 45 : region === "gempa" ? 12 : 26;
  for (let i = 0, n = 0; i < 700 && n < target; i++) {
    const x = -30 + rand() * 61, z = -20 + rand() * 52;
    if (!free(x, z)) continue;
    n++;
    if (region === "tsunami" || rand() < 0.35) palm(x, z, 0.8 + rand() * 0.35);
    else tree(x, z, 0.8 + rand() * 0.4, region === "hutan" && z < -8 && rand() < 0.5);
  }
  // pagar hidup di tepi area
  for (let z = -20; z <= 33; z += 2.4) for (const x of [-33, 35]) b.ball(1.1, rand() > 0.5 ? "#35702f" : "#447f36", x, 0.7, z, 1, 1, 1.2, 8);
  for (let x = -32; x <= 34; x += 2.4) b.ball(1.1, rand() > 0.5 ? "#35702f" : "#447f36", x, 0.7, 35, 1.2, 1, 1, 8);

  return { geometry: b.build(), colliders, doors, roofs, signs, flames, water, hasEvacHill: hill };
}
