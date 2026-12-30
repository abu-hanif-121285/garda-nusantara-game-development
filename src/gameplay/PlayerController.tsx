import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import type * as THREE from "three";
import { Character, type Anim } from "../characters/Character";
import type { CharSpec } from "../characters/models";
import { BOUNDS, SPAWN, type Collider, type World } from "../environments/worlds";
import type { Interactable } from "../missions/MissionManager";
import { audio } from "../systems/AudioManager";
import { input, playerState } from "../systems/input";
import { findNearest } from "./InteractionSystem";

const R = 0.38;
const STEP_UP = 0.55;

export interface Sim {
  frozen: boolean;
  action: { anim: Anim; until: number } | null;
  colliders: Collider[];
  interactables: Interactable[];
  trail: [number, number, number][];
  shake: number;
}

interface Props {
  spec: CharSpec;
  sim: MutableRefObject<Sim>;
  world: World;
  onNear: (it: Interactable | null) => void;
  onInteract: (it: Interactable) => void;
  onMove: (x: number, z: number) => void;
}

export function PlayerController({ spec, sim, world, onNear, onInteract, onMove }: Props) {
  const ref = useRef<THREE.Group>(null);
  const st = useRef({ x: SPAWN[0], y: 0, z: SPAWN[1], vy: 0, heading: Math.PI, grounded: true, landUntil: 0, near: "", splash: 0 });
  const animRef = useRef<Anim>("idle");

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const S = sim.current;
    const now = clock.elapsedTime;
    const busy = !!S.action && performance.now() < S.action.until;
    const canMove = !S.frozen && !busy;

    if (input.warp) {
      [s.x, s.z] = input.warp;
      s.y = 1.1;
      s.vy = 0;
      input.warp = null;
      S.trail.length = 0;
    }
    let ix = input.joyX;
    let iy = input.joyY;
    const k = input.keys;
    if (k.has("KeyD") || k.has("ArrowRight")) ix += 1;
    if (k.has("KeyA") || k.has("ArrowLeft")) ix -= 1;
    if (k.has("KeyW") || k.has("ArrowUp")) iy += 1;
    if (k.has("KeyS") || k.has("ArrowDown")) iy -= 1;
    let mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }
    const running = k.has("ShiftLeft") || k.has("ShiftRight") || input.runToggle;
    const wading = world.water.some((w) => w.wade && s.y < w.y && Math.abs(s.x - w.x) < w.w / 2 && Math.abs(s.z - w.z) < w.d / 2);
    let moving = false;

    if (canMove && mag > 0.08) {
      const sin = Math.sin(input.yaw), cos = Math.cos(input.yaw);
      const dx = ix * cos - iy * sin;
      const dz = -ix * sin - iy * cos;
      const speed = (running ? 7.2 : 3.9) * (wading ? 0.72 : 1) * dt;
      const blocked = (x: number, z: number) =>
        S.colliders.some((c) => Math.abs(x - c.x) < c.hw + R && Math.abs(z - c.z) < c.hd + R && c.h - s.y > STEP_UP);
      const nx = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, s.x + dx * speed));
      if (!blocked(nx, s.z)) s.x = nx;
      const nz = Math.min(BOUNDS.maxZ, Math.max(BOUNDS.minZ, s.z + dz * speed));
      if (!blocked(s.x, nz)) s.z = nz;
      const target = Math.atan2(dx, dz);
      let diff = target - s.heading;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      s.heading += diff * Math.min(1, dt * 14);
      moving = true;
    }

    // gravitasi & pijakan
    let ground = 0;
    for (const c of S.colliders)
      if (Math.abs(s.x - c.x) < c.hw + R * 0.5 && Math.abs(s.z - c.z) < c.hd + R * 0.5 && c.h <= s.y + STEP_UP) ground = Math.max(ground, c.h);
    if (input.jumpQueued) {
      if (s.grounded && canMove) { s.vy = 7.2; s.grounded = false; audio.play("lompat"); }
      input.jumpQueued = false;
    }
    s.vy -= 19 * dt;
    s.y += s.vy * dt;
    if (s.y <= ground) {
      if (!s.grounded && s.vy < -4) s.landUntil = now + 0.18;
      s.y = ground;
      s.vy = 0;
      s.grounded = true;
    } else if (s.y > ground + 0.08) s.grounded = false;

    if (moving && wading && now > s.splash) { audio.play("splash"); s.splash = now + (running ? 0.28 : 0.45); }

    animRef.current = busy ? S.action!.anim
      : !s.grounded ? (s.vy > 0 ? "jump" : "fall")
      : now < s.landUntil ? "land"
      : moving ? (running ? "run" : "walk") : "idle";

    ref.current!.position.set(s.x, s.y, s.z);
    ref.current!.rotation.y = s.heading;
    Object.assign(playerState, { x: s.x, y: s.y, z: s.z, heading: s.heading, anim: animRef.current });

    const last = S.trail[0];
    if (!last || Math.hypot(last[0] - s.x, last[2] - s.z) > 0.25) {
      S.trail.unshift([s.x, s.y, s.z]);
      if (S.trail.length > 120) S.trail.pop();
    }

    const near = S.frozen ? null : findNearest(S.interactables, s.x, s.z);
    const nk = near ? near.id + near.label : "";
    if (nk !== s.near) { s.near = nk; onNear(near); }
    if (input.interactQueued) {
      input.interactQueued = false;
      if (near && !busy) {
        if (near.kind !== "door") s.heading = Math.atan2(near.x - s.x, near.z - s.z);
        onInteract(near);
      }
    }
    if (!S.frozen) onMove(s.x, s.z);
  });

  return (
    <group ref={ref} position={[SPAWN[0], 0, SPAWN[1]]}>
      <Character spec={spec} anim={() => animRef.current} />
    </group>
  );
}
