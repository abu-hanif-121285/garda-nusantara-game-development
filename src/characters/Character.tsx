import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { vertexMat } from "../utils/geo";
import { buildCharacter, type CharSpec } from "./models";

export type Anim = "idle" | "walk" | "run" | "jump" | "fall" | "land" | "interact" | "pickup" | "talk" | "rescue" | "wave";

const shadowGeo = new THREE.CircleGeometry(0.42, 16);
const shadowMat = new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.25, depthWrite: false });

interface Props {
  spec: CharSpec;
  anim: Anim | (() => Anim);
  shadow?: boolean;
  phase?: number;
}

export function Character({ spec, anim, shadow = true, phase = 0 }: Props) {
  const parts = useMemo(() => buildCharacter(spec), [spec]);
  const body = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const aL = useRef<THREE.Group>(null);
  const aR = useRef<THREE.Group>(null);
  const lL = useRef<THREE.Group>(null);
  const lR = useRef<THREE.Group>(null);
  const clock = useRef(phase);

  useFrame((_, dt) => {
    clock.current += Math.min(dt, 0.05);
    const t = clock.current;
    const a = typeof anim === "function" ? anim() : anim;
    // pose target: [lenganKiriX, lenganKananX, lenganKiriZ, lenganKananZ, kakiKiri, kakiKanan, condong, turun, kepalaX, kepalaY]
    let p = [0, 0, -0.1, 0.1, 0, 0, 0, Math.sin(t * 2) * 0.012, Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.6) * 0.15];
    const swing = (speed: number, arm: number, leg: number, lean: number) => {
      const s = Math.sin(t * speed);
      p = [s * arm, -s * arm, -0.12, 0.12, -s * leg, s * leg, lean, Math.abs(Math.cos(t * speed)) * 0.05, 0, 0];
    };
    if (a === "walk") swing(8, 0.6, 0.55, 0.05);
    else if (a === "run") swing(12.5, 1.15, 0.85, 0.22);
    else if (a === "jump") p = [-2.6, -2.6, -0.3, 0.3, -0.5, 0.25, -0.05, 0, -0.15, 0];
    else if (a === "fall") p = [-1.4 + Math.sin(t * 14) * 0.2, -1.4 - Math.sin(t * 14) * 0.2, -0.9, 0.9, -0.2, 0.35, 0.08, 0, 0.2, 0];
    else if (a === "land") p = [0.4, 0.4, -0.4, 0.4, -0.6, -0.6, 0.3, -0.2, 0.1, 0];
    else if (a === "interact") p = [-0.1, -1.35 + Math.sin(t * 10) * 0.15, -0.1, 0.05, 0, 0, 0.1, 0, 0.1, 0];
    else if (a === "pickup") p = [-1.1, -1.1, -0.05, 0.05, -0.7, -0.7, 0.7, -0.32, 0.25, 0];
    else if (a === "talk") p = [-0.2, -0.8 + Math.sin(t * 5) * 0.35, -0.12, 0.25, 0, 0, 0, 0, Math.sin(t * 6) * 0.07, Math.sin(t * 2) * 0.12];
    else if (a === "rescue") p = [-1.5 + Math.sin(t * 7) * 0.2, -1.5 - Math.sin(t * 7) * 0.2, 0.05, -0.05, -0.3, 0.2, 0.35, -0.14, 0.1, 0];
    else if (a === "wave") p = [0, -2.6, -0.1, 0.45 + Math.sin(t * 9) * 0.35, 0, 0, 0, 0, 0, 0];

    const k = 1 - Math.exp(-dt * 16);
    const to = (o: THREE.Object3D, axis: "x" | "y" | "z", v: number) => { o.rotation[axis] += (v - o.rotation[axis]) * k; };
    if (!body.current) return;
    to(aL.current!, "x", p[0]);
    to(aR.current!, "x", p[1]);
    to(aL.current!, "z", p[2]);
    to(aR.current!, "z", p[3]);
    // gamis: ayunan kaki dibuat kecil agar sepatu tetap rapi di bawah gamis
    const legScale = spec.gender === "p" ? 0.45 : 1;
    to(lL.current!, "x", p[4] * legScale);
    to(lR.current!, "x", p[5] * legScale);
    to(upper.current!, "x", p[6] * (spec.gender === "p" ? 0.3 : 1));
    body.current.position.y += (p[7] - body.current.position.y) * k;
    to(head.current!, "x", p[8]);
    to(head.current!, "y", p[9]);
  });

  const m = (g: THREE.BufferGeometry) => <mesh geometry={g} material={vertexMat} castShadow />;
  return (
    <group scale={spec.scale ?? 1}>
      {shadow && <mesh geometry={shadowGeo} material={shadowMat} rotation-x={-Math.PI / 2} position-y={0.03} />}
      <group ref={body}>
        <group ref={lL} position={[-0.12, 0.66, 0]}>{m(parts.legL)}</group>
        <group ref={lR} position={[0.12, 0.66, 0]}>{m(parts.legR)}</group>
        <group position-y={0.66}>
          <group ref={upper}>
            <group position-y={-0.66}>
              {m(parts.torso)}
              <group ref={head} position-y={1.45}>{m(parts.head)}</group>
              <group ref={aL} position={[-0.31, 1.3, 0]}>{m(parts.armL)}</group>
              <group ref={aR} position={[0.31, 1.3, 0]}>{m(parts.armR)}</group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
