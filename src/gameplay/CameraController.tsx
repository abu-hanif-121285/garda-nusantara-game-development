import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { input, playerState } from "../systems/input";
import type { Sim } from "./PlayerController";

/** Kamera third person yang mengikuti pemain dengan halus dan tidak menembus bangunan. */
export function CameraController({ sim, rooms }: { sim: MutableRefObject<Sim>; rooms: { x: number; z: number; hw: number; hd: number }[] }) {
  const camera = useThree((s) => s.camera);
  const look = useRef(new THREE.Vector3(playerState.x, 1.6, playerState.z));
  const dist = useRef(input.dist);
  const lift = useRef(0);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = new THREE.Vector3(playerState.x, playerState.y + 1.55, playerState.z);
    look.current.lerp(t, 1 - Math.exp(-dt * 12));
    // di dalam ruangan (atap disembunyikan) kamera dinaikkan agar dinding tidak menghalangi
    const inside = rooms.some((r) => Math.abs(playerState.x - r.x) < r.hw + 0.3 && Math.abs(playerState.z - r.z) < r.hd + 0.3);
    lift.current += ((inside ? 1 : 0) - lift.current) * Math.min(1, dt * 5);
    const pitch = input.pitch + Math.max(0, 1.05 - input.pitch) * lift.current;
    const cp = Math.cos(pitch);
    const dir = new THREE.Vector3(Math.sin(input.yaw) * cp, Math.sin(pitch), Math.cos(input.yaw) * cp);
    let max = input.dist;
    for (let d = 0.6; !inside && d <= input.dist; d += 0.3) {
      const x = look.current.x + dir.x * d, y = look.current.y + dir.y * d, z = look.current.z + dir.z * d;
      if (sim.current.colliders.some((c) => c.hw > 0.6 || c.hd > 0.6 ? y < c.h && Math.abs(x - c.x) < c.hw + 0.2 && Math.abs(z - c.z) < c.hd + 0.2 : false)) {
        max = Math.max(1.6, d - 0.3);
        break;
      }
    }
    dist.current += (max - dist.current) * Math.min(1, dt * (max < dist.current ? 18 : 4));
    camera.position.copy(look.current).addScaledVector(dir, dist.current);
    if (camera.position.y < 0.6) camera.position.y = 0.6;
    if (sim.current.shake > 0) {
      sim.current.shake = Math.max(0, sim.current.shake - dt);
      const a = Math.min(sim.current.shake, 1) * 0.22;
      camera.position.x += (Math.random() - 0.5) * a;
      camera.position.y += (Math.random() - 0.5) * a;
    }
    camera.lookAt(look.current);
  });
  return null;
}
