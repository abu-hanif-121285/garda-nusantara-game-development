import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Menggabungkan banyak primitif berwarna menjadi satu geometri (1 draw call). */
export class Builder {
  private parts: THREE.BufferGeometry[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];

  add(geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute("uv");
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz),
    );
    g.applyMatrix4(this.stack[this.stack.length - 1].clone().multiply(m));
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    this.parts.push(g);
    return this;
  }

  box(w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
  }
  cyl(rt: number, rb: number, h: number, c: string, x = 0, y = 0, z = 0, seg = 10, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z, rx, ry, rz);
  }
  cone(r: number, h: number, c: string, x = 0, y = 0, z = 0, seg = 8, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.ConeGeometry(r, h, seg), c, x, y, z, rx, ry, rz);
  }
  ball(r: number, c: string, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 14) {
    return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 4)), c, x, y, z, 0, 0, 0, sx, sy, sz);
  }
  rock(r: number, c: string, x = 0, y = 0, z = 0) {
    return this.add(new THREE.DodecahedronGeometry(r), c, x, y, z, x, z, 0);
  }

  /** Terapkan transformasi lokal untuk semua primitif di dalam fn. */
  at(x: number, y: number, z: number, ry: number, fn: () => void, s = 1) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
      new THREE.Vector3(s, s, s),
    );
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
    fn();
    this.stack.pop();
    return this;
  }

  build() {
    if (!this.parts.length) return new THREE.BufferGeometry();
    const out = mergeGeometries(this.parts, false)!;
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    return out;
  }
}

export const vertexMat = new THREE.MeshLambertMaterial({ vertexColors: true });

const textCache = new Map<string, THREE.CanvasTexture>();
/** Tekstur label teks (tanpa font eksternal). */
export function labelTexture(text: string, bg = "rgba(10,35,80,0.88)", fg = "#ffffff") {
  const key = text + bg + fg;
  let t = textCache.get(key);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(4, 4, 504, 88, 30);
  g.fill();
  g.strokeStyle = "#ff8a1f";
  g.lineWidth = 6;
  g.stroke();
  let size = 48;
  do {
    g.font = `bold ${size}px sans-serif`;
    size -= 2;
  } while (g.measureText(text).width > 470 && size > 18);
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 50);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  textCache.set(key, t);
  return t;
}

let softTex: THREE.CanvasTexture | null = null;
export function softTexture() {
  if (softTex) return softTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.5, "rgba(255,255,255,0.6)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  softTex = new THREE.CanvasTexture(c);
  return softTex;
}
