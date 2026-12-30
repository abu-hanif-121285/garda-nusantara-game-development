import { useEffect, useRef, useState } from "react";
import { NPC_POS, type World } from "../environments/worlds";
import { input, playerState } from "../systems/input";
import type { Pos } from "../types";

function useTick(ms: number) {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms]);
}

const nearestGoal = (goals: Pos[]) =>
  goals.map((g) => ({ g, d: Math.hypot(g[0] - playerState.x, g[1] - playerState.z) })).sort((a, b) => a.d - b.d)[0];

export function Compass({ goals }: { goals: Pos[] }) {
  useTick(90);
  const n = nearestGoal(goals);
  if (!n) return null;
  const dx = n.g[0] - playerState.x, dz = n.g[1] - playerState.z;
  // sudut relatif terhadap arah pandang kamera
  const fx = -Math.sin(input.yaw), fz = -Math.cos(input.yaw);
  const ang = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
  return (
    <div className="compass">
      <svg width="28" height="28" viewBox="-14 -14 28 28" style={{ transform: `rotate(${ang}rad)` }}>
        <path d="M0-12 L9 9 L0 4 L-9 9 Z" fill="#ffd21f" stroke="#7a4b00" />
      </svg>
      <span>{Math.round(n.d)} m</span>
    </div>
  );
}

export function Minimap({ world, goals }: { world: World; goals: Pos[] }) {
  useTick(120);
  return (
    <svg className="minimap" viewBox="-34 -28 70 64" aria-label="Peta">
      <rect x="-34" y="-28" width="70" height="64" fill="#7fae66" />
      {world.water.map((w, i) => <rect key={i} x={w.x - w.w / 2} y={w.z - w.d / 2} width={w.w} height={w.d} fill="#4aa8d8" opacity={w.wade ? 0.55 : 1} />)}
      <rect x="-2.5" y="-22" width="5" height="57" fill="#cbd0d8" />
      <rect x="-33" y="14" width="66" height="4" fill="#cbd0d8" />
      {world.colliders.filter((c) => c.hw > 1 || c.hd > 1).map((c, i) => <rect key={i} x={c.x - c.hw} y={c.z - c.hd} width={c.hw * 2} height={c.hd * 2} fill={c.h <= 1 ? "#4f8f3e" : "#8b5a44"} />)}
      {Object.values(NPC_POS).map(([x, z]) => <circle key={x} cx={x} cy={z} r="1.1" fill="#fff" />)}
      {goals.map(([x, z]) => <circle key={`${x},${z}`} cx={x} cy={z} r="2.2" fill="#ffd21f" stroke="#7a4b00" strokeWidth="0.6" />)}
      <g transform={`translate(${playerState.x} ${playerState.z}) rotate(${180 - (playerState.heading * 180) / Math.PI})`}>
        <path d="M0-3.6 L2.6 2.8 L0 1.4 L-2.6 2.8 Z" fill="#f26b1d" stroke="#fff" strokeWidth="0.6" />
      </g>
    </svg>
  );
}

export function FpsCounter() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let n = 0, t = performance.now(), id = 0;
    const loop = (now: number) => {
      n++;
      if (now - t > 500) {
        if (ref.current) ref.current.textContent = `${Math.round((n * 1000) / (now - t))} FPS`;
        n = 0;
        t = now;
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return <div ref={ref} className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded bg-black/50 px-2 text-xs text-white" />;
}
