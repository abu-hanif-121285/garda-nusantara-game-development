import { useFrame } from "@react-three/fiber";
import { memo, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { Character, type Anim } from "../characters/Character";
import { NPCS, victimSpec, type CharSpec } from "../characters/models";
import type { Region } from "../data/regions";
import { Drift, Flame, Rain, Ripples, Water, Wave } from "../environments/Effects";
import { NPC_POS, type World } from "../environments/worlds";
import { CameraController } from "../gameplay/CameraController";
import { PlayerController, type Sim } from "../gameplay/PlayerController";
import { getGoals, key, type Interactable } from "../missions/MissionManager";
import { audio } from "../systems/AudioManager";
import { playerState } from "../systems/input";
import type { ActKind, Mission, NpcId, Pos, Step } from "../types";
import { Builder, labelTexture, vertexMat } from "../utils/geo";

export interface SceneProps {
  region: Region;
  world: World;
  mission: Mission;
  step: number;
  done: Set<string>;
  openDoors: Set<string>;
  talking: NpcId | null;
  quality: "low" | "medium" | "high";
  spec: CharSpec;
  sim: MutableRefObject<Sim>;
  onNear: (it: Interactable | null) => void;
  onInteract: (it: Interactable) => void;
  onMove: (x: number, z: number) => void;
}

export function Label({ text, y, w = 2.6, x = 0, z = 0 }: { text: string; y: number; w?: number; x?: number; z?: number }) {
  return (
    <sprite position={[x, y, z]} scale={[w, w * 0.1875, 1]}>
      <spriteMaterial map={labelTexture(text)} depthWrite={false} />
    </sprite>
  );
}

function Npc({ id, talking }: { id: NpcId; talking: boolean }) {
  const g = useRef<THREE.Group>(null);
  const anim = useRef<Anim>("idle");
  const [x, z] = NPC_POS[id];
  const stroll = id === "anak" || id === "warga";
  useFrame(({ clock }) => {
    if (!g.current) return;
    const near = Math.hypot(playerState.x - x, playerState.z - z) < 4.5;
    let face = 0;
    anim.current = talking ? "talk" : "idle";
    if (near || talking) face = Math.atan2(playerState.x - g.current.position.x, playerState.z - g.current.position.z);
    else if (stroll) {
      const t = clock.elapsedTime * 0.45;
      const px = x + Math.sin(t) * 1.3;
      face = Math.cos(t) > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (Math.abs(Math.cos(t)) > 0.25) { g.current.position.x = px; anim.current = "walk"; }
    } else if (id === "petugas" && Math.sin(clock.elapsedTime * 0.5) > 0.9) anim.current = "wave";
    let d = face - g.current.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    g.current.rotation.y += d * 0.1;
  });
  return (
    <group ref={g} position={[x, 0, z]}>
      <Character spec={NPCS[id].spec} anim={() => anim.current} phase={x} />
      <Label text={NPCS[id].name} y={2.45 * (NPCS[id].spec.scale ?? 1)} />
    </group>
  );
}

type VictimMode = { mode: "wait"; pos: Pos } | { mode: "follow"; order: number } | { mode: "safe"; pos: Pos };

function Victim({ spec, name, state, sim }: { spec: CharSpec; name: string; state: VictimMode; sim: MutableRefObject<Sim> }) {
  const g = useRef<THREE.Group>(null);
  const anim = useRef<Anim>("wave");
  const init = useRef(false);
  useFrame((_, dt) => {
    const o = g.current!;
    if (state.mode !== "follow") {
      o.position.set(state.pos[0], state.mode === "safe" ? heightAt(sim, state.pos) : 0, state.pos[1]);
      anim.current = state.mode === "wait" ? "wave" : "idle";
      o.rotation.y = Math.atan2(playerState.x - o.position.x, playerState.z - o.position.z);
      init.current = true;
      return;
    }
    if (!init.current) { o.position.set(playerState.x, playerState.y, playerState.z + 1.2); init.current = true; }
    let want = (state.order + 1) * 1.25;
    const trail = sim.current.trail;
    let prev: [number, number, number] = [playerState.x, playerState.y, playerState.z];
    let target = prev;
    for (const p of trail) {
      const seg = Math.hypot(p[0] - prev[0], p[2] - prev[2]);
      target = p;
      if (seg >= want) break;
      want -= seg;
      prev = p;
    }
    const dx = target[0] - o.position.x, dz = target[2] - o.position.z;
    const d = Math.hypot(dx, dz);
    const far = Math.hypot(playerState.x - o.position.x, playerState.z - o.position.z) > (state.order + 1) * 1.1;
    if (d > 0.15 && far) {
      const sp = Math.min(d, (d > 3 ? 8 : 4.6) * dt);
      o.position.x += (dx / d) * sp;
      o.position.z += (dz / d) * sp;
      o.rotation.y = Math.atan2(dx, dz);
      anim.current = d > 2 ? "run" : "walk";
    } else anim.current = "idle";
    o.position.y += (target[1] - o.position.y) * Math.min(1, dt * 10);
  });
  return (
    <group ref={g}>
      <Character spec={spec} anim={() => anim.current} />
      <Label text={state.mode === "wait" ? `${name} — butuh bantuan` : state.mode === "safe" ? `${name} ✓ aman` : `${name} mengikuti`} y={2.35 * (spec.scale ?? 1)} w={2.4} />
    </group>
  );
}

const heightAt = (sim: MutableRefObject<Sim>, [x, z]: Pos) =>
  sim.current.colliders.reduce((h, c) => (c.h <= 1.05 && Math.abs(x - c.x) < c.hw && Math.abs(z - c.z) < c.hd ? Math.max(h, c.h) : h), 0);

const propCache = new Map<string, THREE.BufferGeometry>();
function prop(kind: string) {
  let g = propCache.get(kind);
  if (g) return g;
  const b = new Builder();
  if (kind === "bersih") for (let i = 0; i < 14; i++) b.rock(0.14 + (i % 4) * 0.06, ["#7a6a55", "#e5e7eb", "#2563eb", "#6b4f33"][i % 4], Math.sin(i * 2.4) * (i % 5) * 0.17, 0.15 + (i % 3) * 0.1, Math.cos(i * 2.4) * (i % 5) * 0.17);
  if (kind === "hole") b.cyl(0.55, 0.65, 0.12, "#4a3424", 0, 0.06, 0, 14).cyl(0.12, 0.09, 0.22, "#c2733a", 0.75, 0.11, 0.2).ball(0.14, "#4caf50", 0.75, 0.3, 0.2);
  if (kind === "tree") b.cyl(0.55, 0.65, 0.12, "#4a3424", 0, 0.06, 0, 14).cyl(0.06, 0.09, 1.1, "#7a5232", 0, 0.6, 0).ball(0.5, "#3fa34a", 0, 1.35, 0).ball(0.3, "#62c257", 0.25, 1.65, 0.1);
  if (kind === "sand") for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r % 2); i++) b.ball(0.45, "#c8ad7f", -0.75 + i * 0.75 + (r % 2) * 0.37, 0.16 + r * 0.24, 0, 1, 0.35, 0.65);
  if (kind === "speaker") b.cyl(0.08, 0.1, 2.6, "#6b7280", 0, 1.3, 0).cone(0.35, 0.6, "#f26b1d", 0.3, 2.6, 0, 10, 0, 0, Math.PI / 2).cone(0.35, 0.6, "#f26b1d", -0.3, 2.6, 0, 10, 0, 0, -Math.PI / 2).ball(0.14, "#22c55e", 0, 2.95, 0);
  if (kind === "ash") b.cyl(0.3, 0.9, 0.3, "#8b8580", 0, 0.15, 0, 12).cyl(0.1, 0.4, 0.2, "#a29c96", 0.5, 0.1, 0.3);
  if (kind === "ember") for (let i = 0; i < 8; i++) b.cyl(0.05, 0.05, 0.9, i % 2 ? "#221a16" : "#b8430f", Math.sin(i) * 0.3, 0.08 + (i % 3) * 0.04, Math.cos(i * 2) * 0.3, 5, 0, i, Math.PI / 2);
  if (kind === "Pelampung") b.add(new THREE.TorusGeometry(0.35, 0.13, 10, 20), "#f26b1d", 0, 0, 0).box(0.14, 0.3, 0.3, "#ffffff", 0.35, 0, 0).box(0.14, 0.3, 0.3, "#ffffff", -0.35, 0, 0);
  if (kind === "P3K") b.box(0.7, 0.5, 0.3, "#f8fafc").box(0.34, 0.11, 0.33, "#dc2626").box(0.11, 0.34, 0.33, "#dc2626").box(0.25, 0.08, 0.1, "#dc2626", 0, 0.3, 0);
  if (kind === "Tali") for (let i = 0; i < 4; i++) b.add(new THREE.TorusGeometry(0.32, 0.05, 6, 20), "#d4a017", 0, i * 0.07 - 0.1, 0, Math.PI / 2);
  if (kind === "Air") for (const x of [-0.2, 0.2]) b.cyl(0.16, 0.16, 0.55, "#60a5fa", x, 0, 0).cyl(0.07, 0.07, 0.12, "#1d4ed8", x, 0.33, 0);
  if (kind === "Selimut") b.cyl(0.25, 0.25, 0.75, "#7c3aed", 0, 0, 0, 12, 0, 0, Math.PI / 2).box(0.1, 0.52, 0.52, "#f59e0b");
  if (kind === "Masker") b.ball(0.32, "#f1f5f9", 0, 0, 0, 1, 0.75, 0.55).cyl(0.09, 0.09, 0.08, "#94a3b8", 0, 0, 0.19, 10, Math.PI / 2).add(new THREE.TorusGeometry(0.38, 0.02, 6, 20), "#475569");
  if (kind === "Kacamata") b.box(0.8, 0.3, 0.14, "#1f2937").box(0.3, 0.2, 0.16, "#7dd3fc", -0.2).box(0.3, 0.2, 0.16, "#7dd3fc", 0.2);
  if (kind === "Radio") b.box(0.34, 0.6, 0.2, "#1f2937").cyl(0.025, 0.025, 0.4, "#111827", 0.1, 0.48, 0).box(0.22, 0.16, 0.22, "#4ade80", 0, 0.12, 0);
  if (kind === "Peta") b.box(0.9, 0.06, 0.65, "#f5e6b8", 0, 0, 0, 0.8).box(0.3, 0.07, 0.2, "#65a30d", -0.2, 0.02, 0, 0.8).box(0.1, 0.075, 0.6, "#38bdf8", 0.2, 0, 0, 0.8);
  if (kind === "panel") b.cyl(0.07, 0.07, 1.3, "#6b7280", -0.6, 0.65, 0).cyl(0.07, 0.07, 1.3, "#6b7280", 0.6, 0.65, 0).box(1.6, 1, 0.12, "#14305c", 0, 1.55, 0).box(1.4, 0.8, 0.14, "#f8fafc", 0, 1.55, 0).box(1, 0.12, 0.16, "#f26b1d", 0, 1.8, 0).box(0.9, 0.08, 0.16, "#14305c", -0.1, 1.55, 0).box(1.1, 0.08, 0.16, "#14305c", 0, 1.35, 0);
  if (kind === "lens") b.add(new THREE.TorusGeometry(0.32, 0.07, 10, 22), "#14305c").ball(0.28, "#a5e3ff", 0, 0, 0, 1, 1, 0.15).cyl(0.07, 0.07, 0.45, "#f26b1d", 0.34, -0.34, 0, 8, 0, 0, Math.PI / 4);
  g = b.build();
  propCache.set(kind, g);
  return g;
}

function Spin({ children, y = 1 }: { children: React.ReactNode; y?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    g.current!.rotation.y = clock.elapsedTime * 1.5;
    g.current!.position.y = y + Math.sin(clock.elapsedTime * 2.5) * 0.12;
  });
  return <group ref={g}>{children}</group>;
}

const M = ({ k }: { k: string }) => <mesh geometry={prop(k)} material={vertexMat} castShadow />;

function ActVisual({ kind, label, finished, region }: { kind: ActKind; label: string; finished: boolean; region: string }) {
  if (kind === "tanam") return <M k={finished ? "tree" : "hole"} />;
  if (kind === "padam") return finished ? <M k="ember" /> : <><M k="ember" /><Flame scale={0.8} /></>;
  if (kind === "bersih") return finished ? null : <M k={region === "gunung" ? "ash" : "bersih"} />;
  const speaker = label.startsWith("Pengeras");
  if (finished) return <M k={speaker ? "speaker" : "sand"} />;
  return (
    <mesh position-y={speaker ? 1.3 : 0.35}>
      <boxGeometry args={speaker ? [0.3, 2.6, 0.3] : [2.2, 0.7, 0.6]} />
      <meshBasicMaterial color="#fde047" wireframe />
    </mesh>
  );
}

function MissionObjects({ mission, step, done, region }: { mission: Mission; step: number; done: Set<string>; region: string }) {
  return (
    <>
      {mission.steps.map((s: Step, si) => {
        if (s.t === "act" && si <= step)
          return s.targets.map((t, i) => (
            <group key={key(si, i)} position={[t.pos[0], 0, t.pos[1]]}>
              <ActVisual kind={s.kind} label={t.label} finished={done.has(key(si, i))} region={region} />
            </group>
          ));
        if (si !== step) return null;
        if (s.t === "collect" || s.t === "observe")
          return (s.t === "collect" ? s.items : s.points).map((it, i) => {
            if (done.has(key(si, i))) return null;
            const kind = s.t === "observe" ? "lens" : (["Pelampung", "P3K", "Tali", "Air", "Selimut", "Masker", "Kacamata", "Radio", "Peta"].find((n) => it.label.includes(n)) ?? "lens");
            return (
              <group key={key(si, i)} position={[it.pos[0], 0, it.pos[1]]}>
                <Spin y={1.1}><M k={kind} /></Spin>
                <Label text={it.label} y={2.1} w={2.2} />
              </group>
            );
          });
        if (s.t === "choose" || s.t === "sequence" || s.t === "match")
          return (
            <group key={si} position={[s.pos[0], 0, s.pos[1]]}>
              <M k="panel" />
              <Label text={s.title} y={2.5} w={3} />
            </group>
          );
        if (s.t === "drill")
          return (
            <group key={si} position={[s.pos[0], s.pos[0] > 20 ? 1 : 0, s.pos[1]]}>
              <Label text={s.label} y={2.6} w={3} />
            </group>
          );
        return null;
      })}
    </>
  );
}

const ringGeo = new THREE.RingGeometry(0.9, 1.15, 32);
const coneGeo = new THREE.ConeGeometry(0.3, 0.6, 4);
const goalMat = new THREE.MeshBasicMaterial({ color: "#ffd21f", transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, fog: false });

function Beacon({ pos, sim }: { pos: Pos; sim: MutableRefObject<Sim> }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const h = heightAt(sim, pos);
    g.current!.position.y = h;
    g.current!.children[0].scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.12);
    g.current!.children[1].position.y = 3.2 + Math.sin(clock.elapsedTime * 3) * 0.2;
    g.current!.children[1].rotation.y = clock.elapsedTime * 2;
  });
  return (
    <group ref={g} position={[pos[0], 0, pos[1]]}>
      <mesh geometry={ringGeo} material={goalMat} rotation-x={-Math.PI / 2} position-y={0.36} />
      <mesh geometry={coneGeo} material={goalMat} rotation-x={Math.PI} />
    </group>
  );
}

function Door({ d, open }: { d: World["doors"][number]; open: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    g.current!.rotation.y += ((open ? -1.7 : 0) - g.current!.rotation.y) * Math.min(1, dt * 8);
  });
  return (
    <group ref={g} position={[d.x - d.w / 2, 0, d.z]}>
      <mesh position={[d.w / 2, 1.25, 0]} castShadow>
        <boxGeometry args={[d.w, 2.5, 0.14]} />
        <meshLambertMaterial color="#8a5a33" />
      </mesh>
      <mesh position={[d.w - 0.25, 1.2, 0]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshLambertMaterial color="#f4c542" />
      </mesh>
    </group>
  );
}

function Roofs({ world }: { world: World }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    g.current!.children.forEach((c, i) => {
      const r = world.roofs[i];
      c.visible = !(Math.abs(playerState.x - r.x) < r.hw + 0.6 && Math.abs(playerState.z - r.z) < r.hd + 0.6);
    });
  });
  return (
    <group ref={g}>
      {world.roofs.map((r, i) => <mesh key={i} geometry={r.geo} material={vertexMat} castShadow />)}
    </group>
  );
}

function Lights({ region, shadows }: { region: Region; shadows: boolean }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const dir = useRef<THREE.DirectionalLight>(null);
  const flash = useRef(0);
  const storm = region.sounds.includes("petir");
  useFrame((_, dt) => {
    if (storm && Math.random() < dt * 0.07) { flash.current = 0.35; audio.play("petir"); }
    flash.current = Math.max(0, flash.current - dt);
    if (hemi.current) hemi.current.intensity = 1.35 + (flash.current > 0.2 || (flash.current > 0 && flash.current < 0.08) ? 2.2 : 0);
    const d = dir.current!;
    d.position.set(playerState.x + 14, 24, playerState.z + 10);
    d.target.position.set(playerState.x, 0, playerState.z);
    d.target.updateMatrixWorld();
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#e8f4ff", "#6b5b45", 1.35]} />
      <directionalLight
        ref={dir} intensity={region.sun} color={region.weather === "asap" ? "#ffb877" : "#fff3dc"} castShadow={shadows}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.002}
      />
    </>
  );
}

const Static = memo(function Static({ world, shadows }: { world: World; shadows: boolean }) {
  return (
    <>
      <mesh geometry={world.geometry} material={vertexMat} castShadow={shadows} receiveShadow={shadows} />
      {world.water.map((w, i) => <Water key={i} {...w} />)}
      {world.signs.map((s, i) => <Label key={i} text={s.text} x={s.pos[0]} y={s.pos[1]} z={s.pos[2]} w={s.w} />)}
      {world.flames.map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]}><Flame scale={s} smoke={i % 2 === 0} /></group>
      ))}
    </>
  );
});

/** Gelombang besar di kejauhan saat peringatan tsunami. */
function FarWave() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const k = (clock.elapsedTime * 0.045) % 1;
    g.current!.position.z = -62 + k * 26;
    g.current!.scale.y = 0.5 + k * 0.9;
  });
  return (
    <group ref={g}>
      <group rotation-y={-Math.PI / 2}><Wave length={110} height={8} width={5} /></group>
    </group>
  );
}

export function RegionScene(p: SceneProps) {
  const { region, world, mission, step, done, quality } = p;
  const shadows = quality === "high";
  const density = quality === "low" ? 0.3 : quality === "medium" ? 0.6 : 1;
  const goals = useMemo(() => getGoals(mission, step, done), [mission, step, done]);
  const current = mission.steps[step];

  return (
    <>
      <color attach="background" args={[region.sky]} />
      <fog attach="fog" args={[region.sky, region.fog[0], region.fog[1] * (quality === "low" ? 0.8 : 1)]} />
      <Lights region={region} shadows={shadows} />
      <Static world={world} shadows={shadows} />
      <Roofs world={world} />
      {world.water.filter((w) => w.wade).map((w) => <Ripples key="riak" y={w.y} />)}
      {(mission.id === "tsunami-2" || mission.id === "tsunami-3") && <FarWave />}
      {world.doors.map((d) => <Door key={d.id} d={d} open={p.openDoors.has(d.id)} />)}
      {region.weather === "hujan" && <Rain count={Math.round(1100 * density)} />}
      {region.weather === "abu" && <Drift count={Math.round(700 * density)} color="#4d4845" size={0.2} speed={-0.9} opacity={0.9} />}
      {region.weather === "debu" && <Drift count={Math.round(300 * density)} color="#b79f7d" size={0.35} speed={0.15} opacity={0.6} />}
      {region.weather === "asap" && <Drift count={Math.round(220 * density)} color="#8b7d74" size={2.6} speed={0.35} opacity={0.22} />}
      {region.weather === "cerah" && <Drift count={Math.round(60 * density)} color="#ffffff" size={0.12} speed={0.1} opacity={0.8} />}

      {(Object.keys(NPC_POS) as NpcId[]).map((id) => <Npc key={id} id={id} talking={p.talking === id} />)}

      {mission.steps.map((s, si) => {
        if (s.t !== "rescue" || si > step) return null;
        let order = 0;
        return s.victims.map((v, i) => {
          const got = done.has(key(si, i));
          const state: VictimMode = si < step
            ? { mode: "safe", pos: [s.safe[0] - 2.4 + i * 1.6, s.safe[1] + 1] }
            : got ? { mode: "follow", order: order++ } : { mode: "wait", pos: v.pos };
          return <Victim key={key(si, i)} spec={victimSpec(v.kind)} name={v.name} state={state} sim={p.sim} />;
        });
      })}

      <MissionObjects mission={mission} step={step} done={done} region={region.id} />
      {current && goals.map((g) => <Beacon key={g.join()} pos={g} sim={p.sim} />)}

      <PlayerController spec={p.spec} sim={p.sim} world={world} onNear={p.onNear} onInteract={p.onInteract} onMove={p.onMove} />
      <CameraController sim={p.sim} rooms={world.roofs} />
    </>
  );
}
