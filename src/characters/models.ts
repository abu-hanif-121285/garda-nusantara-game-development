import * as THREE from "three";
import { Builder } from "../utils/geo";
import type { Gender, NpcId, VictimKind } from "../types";

/**
 * ATURAN MUTLAK: setiap karakter dengan gender "p" SELALU dibangun dengan jilbab
 * (menutup rambut, leher, dada) dan gamis longgar berlengan panjang sampai mata kaki.
 * Tidak ada opsi untuk menonaktifkannya dan tidak ada geometri rambut pada karakter perempuan.
 */
export interface CharSpec {
  gender: Gender;
  outfit: "rescue" | "civil" | "school";
  main: string;
  accent: string;
  hijab?: string;
  helmet?: string;
  peci?: boolean;
  elder?: boolean;
  scale?: number;
}

export interface CharParts {
  torso: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  armL: THREE.BufferGeometry;
  armR: THREE.BufferGeometry;
  legL: THREE.BufferGeometry;
  legR: THREE.BufferGeometry;
}

const SKIN = "#f3b487";
const NAVY = "#14305c";
const HIJAB_BLUE = "#323e63";
const GAMIS = "#4a5a82";
const BOOT = "#3a2a22";
const cache = new Map<string, CharParts>();

export function buildCharacter(s: CharSpec): CharParts {
  const key = JSON.stringify(s);
  const hit = cache.get(key);
  if (hit) return hit;
  const female = s.gender === "p";
  const rescue = s.outfit === "rescue";
  const hijab = s.hijab ?? HIJAB_BLUE;

  // ——— Badan (origin di lantai) ———
  const t = new Builder();
  if (female) {
    // Gamis: longgar, lurus melebar, dari bahu sampai mata kaki
    const gamis = rescue ? GAMIS : s.main;
    t.cyl(0.22, 0.43, 1.24, gamis, 0, 0.76, 0, 18);
    t.cyl(0.435, 0.445, 0.07, s.accent, 0, 0.19, 0, 18);
    if (rescue) {
      // Rompi keselamatan longgar di atas gamis
      t.cyl(0.3, 0.345, 0.32, s.main, 0, 0.9, 0, 18);
      t.cyl(0.34, 0.35, 0.05, "#e8eef5", 0, 0.82, 0, 18);
    }
    // Jilbab panjang: menutup leher, bahu, dan dada
    t.cyl(0.2, 0.37, 0.44, hijab, 0, 1.23, 0, 18);
    t.ball(0.37, hijab, 0, 1.01, 0, 1, 0.16, 1, 18);
  } else {
    t.cyl(0.24, 0.27, 0.62, s.main, 0, 1.06, 0, 14);
    t.cyl(0.275, 0.26, 0.2, rescue ? NAVY : s.accent, 0, 0.72, 0, 14);
    t.cyl(0.25, 0.25, 0.09, rescue ? NAVY : s.main, 0, 1.33, 0, 14);
    t.cyl(0.085, 0.085, 0.12, SKIN, 0, 1.4, 0);
    if (rescue) {
      t.cyl(0.285, 0.285, 0.055, "#e8eef5", 0, 0.98, 0, 14);
      t.cyl(0.282, 0.282, 0.07, "#20242c", 0, 0.8, 0, 14);
      t.box(0.1, 0.08, 0.03, "#c9d1d9", 0, 0.8, 0.28);
      t.box(0.09, 0.2, 0.06, "#1d2128", -0.15, 1.17, 0.25);
    }
  }
  if (rescue) {
    // Lambang GARDA (perisai) + tas perlengkapan
    const fz = female ? 0.325 : 0.265;
    const fy = female ? 1.15 : 1.14;
    t.box(0.13, 0.11, 0.02, "#ffffff", 0.09, fy, fz, female ? -0.33 : 0);
    t.box(0.09, 0.06, 0.025, "#f26b1d", 0.09, fy + 0.005, fz + 0.004, female ? -0.33 : 0);
    const bz = female ? -0.38 : -0.34;
    t.box(0.42, 0.48, 0.2, "#2b3445", 0, 1.06, bz);
    t.box(0.32, 0.18, 0.06, "#f26b1d", 0, 0.94, bz - 0.12);
    t.box(0.2, 0.14, 0.02, "#ffffff", 0, 1.18, bz - 0.11);
    t.cyl(0.07, 0.07, 0.44, "#c9a227", 0, 1.34, bz, 8, 0, 0, Math.PI / 2);
  }

  // ——— Kepala (origin di leher, y = 1.45) — wajah mengikuti ilustrasi beranda ———
  const h = new Builder();
  const cy = 0.19;
  if (female) {
    h.ball(0.31, hijab, 0, cy, -0.02, 1, 1.05, 1, 22);
    h.ball(0.25, SKIN, 0, cy, 0.19, 0.86, 0.9, 0.52, 24);
    // sambungan kain dari kepala ke bingkai wajah, supaya tidak ada celah dari samping
    h.add(new THREE.CylinderGeometry(0.235, 0.285, 0.24, 28, 1, true), hijab, 0, cy + 0.005, 0.14, Math.PI / 2, 0, 0, 1, 1, 1.04);
    h.add(new THREE.TorusGeometry(0.218, 0.032, 8, 28), hijab, 0, cy + 0.005, 0.255, 0, 0, 0, 0.99, 1.04, 1);
  } else {
    h.ball(0.27, SKIN, 0, cy, 0, 1, 1.02, 0.96, 24);
    const hair = s.elder ? "#d8d8d8" : "#2b1a13";
    h.add(new THREE.SphereGeometry(0.29, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, cy + 0.02, -0.02, -0.25);
    h.ball(0.24, hair, 0, cy + 0.02, -0.07, 1.05, 1, 0.9);
    for (const sx of [-1, 1]) {
      h.ball(0.066, SKIN, sx * 0.27, cy - 0.015, 0.01, 0.7, 1.1, 0.9);
      h.ball(0.036, "#d98c62", sx * 0.3, cy - 0.015, 0.025, 0.5, 1.1, 0.8, 8);
      h.box(0.03, 0.13, 0.07, hair, sx * 0.258, cy + 0.09, 0.075); // cambang
    }
    // poni yang keluar dari bawah helm
    if (!s.peci) [-0.17, -0.11, -0.045, 0.03, 0.1, 0.165].forEach((x, i) =>
      h.cone(0.045, 0.1 + (i % 2) * 0.025, hair, x, cy + 0.165, 0.235 - Math.abs(x) * 0.42, 5, Math.PI + 0.25, 0, (i % 2 ? 0.35 : -0.25)));
  }

  // titik pada permukaan wajah, agar mata/mulut menempel mengikuti lengkung kepala
  const [fa, fb, fc, f0] = female ? [0.215, 0.225, 0.13, 0.19] : [0.27, 0.275, 0.259, 0];
  const surf = (x: number, y: number) => f0 + fc * Math.sqrt(Math.max(0.05, 1 - (x / fa) ** 2 - (y / fb) ** 2));
  const dot = (r: number, c: string, x: number, y: number, off: number, sx = 1, sy = 1, sz = 0.4, seg = 14) =>
    h.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 4)), c, x, cy + y, surf(x, y) + off, 0, x * 2, 0, sx, sy, sz);
  const arc = (r: number, tube: number, c: string, x: number, y: number, len: number, off: number, tilt: number) =>
    h.add(new THREE.TorusGeometry(r, tube, 6, 12, len), c, x, cy + y, surf(x, y + r) + off, 0, x * 2, Math.PI / 2 - len / 2 + tilt);
  const ex = female ? 0.079 : 0.088;
  for (const sd of [-1, 1]) {
    const x = sd * ex;
    dot(0.06, "#ffffff", x, 0.015, -0.004, 0.95, 1.12, 0.34);
    dot(0.043, "#6b3a1c", x - sd * 0.005, 0.012, 0.01, 1, 1.12);
    dot(0.028, "#1c0f0a", x - sd * 0.005, 0.012, 0.019, 1, 1.12);
    dot(0.012, "#ffffff", x + 0.012, 0.034, 0.028, 1, 1, 0.5, 8);
    dot(0.006, "#ffffff", x - 0.013, -0.006, 0.027, 1, 1, 0.5, 6);
    arc(0.062, female ? 0.009 : 0.007, "#24140e", x, 0.018, 2.3, 0.017, 0); // garis kelopak
    if (female) h.box(0.026, 0.009, 0.012, "#24140e", x + sd * 0.058, cy + 0.052, surf(x + sd * 0.058, 0.05) + 0.012, 0, 0, sd * 0.6);
    arc(0.085, female ? 0.009 : 0.015, s.elder ? "#b9b9b9" : "#2b1a13", x, 0.038, female ? 1.15 : 1.25, 0.014, sd * -0.12); // alis
    dot(0.036, "#f5a584", sd * (female ? 0.125 : 0.148), -0.055, -0.001, 1.1, 0.75, 0.13, 12); // pipi
  }
  dot(0.027, "#e59d70", 0, -0.035, 0.008, 1.1, 0.9, 0.8, 10); // hidung
  // senyum terbuka dengan gigi
  const mw = female ? 0.062 : 0.078;
  const my = female ? -0.082 : -0.085;
  const mz = surf(0, my - 0.02);
  const half = () => new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  h.add(half(), "#8a3a2a", 0, cy + my + 0.006, mz - 0.004, 0, 0, 0, mw * 1.12, mw * (female ? 0.68 : 0.86), 0.022);
  h.add(half(), "#5e1712", 0, cy + my + 0.003, mz + 0.001, 0, 0, 0, mw, mw * (female ? 0.56 : 0.74), 0.022);
  h.add(half(), "#ffffff", 0, cy + my + 0.004, mz + 0.006, 0, 0, 0, mw * 0.93, mw * (female ? 0.3 : 0.32), 0.022);
  if (!female) h.ball(0.03, "#d9645a", 0, cy + my - 0.045, mz + 0.008, 1.1, 0.5, 0.5, 8);
  if (s.elder) for (const sd of [-1, 1]) h.add(new THREE.TorusGeometry(0.074, 0.008, 6, 18), "#444444", sd * ex, cy + 0.015, surf(ex, 0) + 0.036);

  if (s.helmet) {
    const hy = cy + 0.155;
    const r = female ? 0.335 : 0.322;
    const tilt = -0.08;
    // potongan permukaan kubah helm: phi 0 = depan
    const patch = (k: number, c: string, phi: number, w: number, lo: number, hi: number) =>
      h.add(new THREE.SphereGeometry(r * k, 16, 6, Math.PI / 2 - phi - w / 2, w, Math.PI / 2 - hi, hi - lo), c, 0, hy, -0.02, tilt, 0, 0, 1, 0.92, 1.04);
    h.add(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), s.helmet, 0, hy, -0.02, tilt, 0, 0, 1, 0.92, 1.04);
    h.add(new THREE.TorusGeometry(r, 0.028, 6, 30), s.helmet, 0, hy, -0.02, Math.PI / 2 + tilt);
    h.add(new THREE.TorusGeometry(r * 0.985, 0.03, 6, 20, Math.PI), s.helmet, 0, hy, -0.02, 0, Math.PI / 2, 0, 1.02, 0.93, 1.6);
    // tali dagu
    h.add(new THREE.TorusGeometry(female ? 0.292 : 0.268, 0.013, 6, 20, Math.PI), "#33363d", 0, cy + 0.02, female ? 0.1 : 0.06, 0, 0, Math.PI, 1, female ? 1 : 1.08, 1);
    if (female) {
      for (const sd of [-1, 1]) {
        patch(1.012, "#33363d", sd * 1.0, 0.34, 0.2, 0.5);
        patch(1.012, "#33363d", sd * 1.55, 0.26, 0.24, 0.5);
      }
    } else {
      // kacamata pelindung besar di depan helm
      patch(1.03, "#3a3d44", 0, Math.PI * 1.98, 0.3, 0.46);
      patch(1.07, "#3a3d44", 0, 1.7, 0.12, 0.72);
      patch(1.085, "#f7b98a", 0, 1.46, 0.2, 0.63);
      patch(1.092, "#fff1e2", -0.36, 0.2, 0.26, 0.57);
      patch(1.092, "#fff1e2", 0.42, 0.1, 0.26, 0.57);
    }
  } else if (s.peci && !female) {
    h.cyl(0.215, 0.25, 0.17, "#16161c", 0, cy + 0.265, -0.02, 18);
  }

  // ——— Lengan panjang (origin di bahu) ———
  const arm = (side: 1 | -1) => {
    const a = new Builder();
    const sleeve = female && rescue ? GAMIS : s.main;
    a.ball(0.1, female ? hijab : sleeve, 0, -0.02, 0);
    a.cyl(0.082, female ? 0.108 : 0.085, 0.52, sleeve, 0, -0.29, 0);
    a.cyl(female ? 0.11 : 0.09, female ? 0.11 : 0.09, 0.05, rescue ? "#e8eef5" : s.accent, 0, -0.52, 0);
    a.ball(0.075, rescue ? "#2b2f38" : SKIN, 0, -0.6, 0);
    if (rescue && side === 1 && !female) a.box(0.02, 0.09, 0.12, "#d21f2b", 0.1, -0.14, 0).box(0.021, 0.045, 0.121, "#ffffff", 0.1, -0.163, 0);
    return a.build();
  };
  // ——— Kaki (origin di pinggul, y = 0.66) ———
  const leg = () => {
    const l = new Builder();
    if (!female) l.cyl(0.11, 0.095, 0.5, rescue ? NAVY : s.accent, 0, -0.25, 0);
    else l.cyl(0.07, 0.07, 0.5, NAVY, 0, -0.27, 0);
    l.cyl(0.11, 0.115, 0.15, rescue ? BOOT : "#2c2c34", 0, -0.55, 0);
    l.box(0.19, 0.11, female ? 0.26 : 0.31, rescue ? BOOT : "#2c2c34", 0, -0.595, female ? 0.07 : 0.06);
    return l.build();
  };

  const parts: CharParts = { torso: t.build(), head: h.build(), armL: arm(-1), armR: arm(1), legL: leg(), legR: leg() };
  cache.set(key, parts);
  return parts;
}

export const heroSpec = (gender: Gender, helmet: string): CharSpec => ({ gender, outfit: "rescue", main: "#f26b1d", accent: "#f26b1d", hijab: HIJAB_BLUE, helmet });

export const NPCS: Record<NpcId, { name: string; spec: CharSpec }> = {
  komandan: { name: "Komandan Arif", spec: { gender: "l", outfit: "rescue", main: NAVY, accent: NAVY, helmet: "#ffffff" } },
  petugas: { name: "Kak Rahma (Petugas)", spec: { gender: "p", outfit: "rescue", main: "#f26b1d", accent: "#f26b1d", hijab: "#2b62b5", helmet: "#d93025" } },
  kades: { name: "Pak Kepala Desa", spec: { gender: "l", outfit: "civil", main: "#7a4a2b", accent: "#33302e", peci: true } },
  guru: { name: "Ibu Guru Lestari", spec: { gender: "p", outfit: "civil", main: "#2f6b57", accent: "#e7c873", hijab: "#e9dfc8" } },
  anak: { name: "Fikri", spec: { gender: "l", outfit: "school", main: "#f4f4f4", accent: "#b3202a", scale: 0.78 } },
  warga: { name: "Bu Wati", spec: { gender: "p", outfit: "civil", main: "#7d3c63", accent: "#f0b9c8", hijab: "#5e2a4a" } },
};

export const victimSpec = (k: VictimKind): CharSpec =>
  ({
    anakL: { gender: "l", outfit: "civil", main: "#2e8bd1", accent: "#394150", scale: 0.76 },
    anakP: { gender: "p", outfit: "school", main: "#8e2f45", accent: "#ffffff", hijab: "#ffffff", scale: 0.76 },
    ibu: { gender: "p", outfit: "civil", main: "#3d5a80", accent: "#98c1d9", hijab: "#98557a" },
    bapak: { gender: "l", outfit: "civil", main: "#3f7d4a", accent: "#2f3640" },
    nenek: { gender: "p", outfit: "civil", main: "#6d597a", accent: "#e5e5e5", hijab: "#b9b4c7", elder: true, scale: 0.92 },
    kakek: { gender: "l", outfit: "civil", main: "#8d6e4f", accent: "#3b3b3b", elder: true, peci: true, scale: 0.92 },
  })[k] as CharSpec;
