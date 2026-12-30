import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import keyart from "../assets/keyart.jpg";
import { Page } from "../components/ui";
import { ENCYCLOPEDIA, type Diorama } from "../data/encyclopedia";
import { Drift, Flame, Water, Wave } from "../environments/Effects";
import { Builder, labelTexture, vertexMat } from "../utils/geo";

function base(kind: Diorama) {
  const b = new Builder();
  b.cyl(3.6, 3.2, 0.5, "#8a6a48", 0, -0.45, 0, 40);
  if (kind !== "gempa") b.cyl(3.6, 3.6, 0.14, kind === "tsunami" ? "#e0ca89" : "#6ea852", 0, -0.14, 0, 40);
  const tree = (x: number, z: number, y = 0, s = 1) => b.cyl(0.08 * s, 0.11 * s, 0.7 * s, "#6f4e32", x, y + 0.35 * s, z).ball(0.45 * s, "#2f8f3e", x, y + 0.95 * s, z);
  const house = (x: number, z: number, y = 0) => b.box(0.8, 0.55, 0.7, "#f6e7c1", x, y + 0.27, z).cone(0.7, 0.45, "#b5432c", x, y + 0.77, z, 4, 0, Math.PI / 4).box(0.18, 0.32, 0.05, "#7a4b2a", x, y + 0.16, z + 0.36);
  if (kind === "air") {
    b.cone(1.7, 2.2, "#6d8f5a", -2, 1, -1);
    b.cyl(1.4, 1.4, 0.06, "#3d9fd6", 1.6, -0.04, 0.9, 30);
    house(-0.4, 1.6); tree(-1.2, 1.9); tree(1.2, -2);
  }
  if (kind === "gunung") {
    b.cyl(0.45, 2.6, 2.6, "#5a4a3e", 0, 1.25, 0, 24);
    b.cyl(0.4, 0.4, 0.15, "#ff6a1a", 0, 2.58, 0);
    b.box(0.3, 2.2, 0.1, "#ff5a14", 0.1, 1.2, 1.5, -0.68);
    b.ball(0.7, "#ff7a1a", 0, -0.35, 2.7, 1.4, 0.5, 0.6);
    house(2.4, 1.2); tree(-2.6, 1); tree(2.5, -1.3);
  }
  if (kind === "longsor") {
    b.box(4.4, 0.6, 3.6, "#5f9a47", -0.4, 0.9, -0.8, 0.55);
    b.box(1.5, 0.64, 3.62, "#9a673e", -0.5, 0.91, -0.79, 0.55);
    for (let i = 0; i < 24; i++) b.rock(0.1 + (i % 4) * 0.06, "#8b6a4c", -1 + (i % 6) * 0.22, 0.1, 0.9 + (i % 5) * 0.2);
    tree(-2.1, -0.8, 1.2); tree(1.2, -1.2, 1.5); tree(1, 0, 0.6); house(0.3, 2.2);
  }
  if (kind === "tsunami") { house(1.6, 0.4); house(2.2, -1); tree(1, 1.6); b.box(1.2, 0.7, 1.4, "#4f8f3e", 2.4, 0.3, 1.4); }
  if (kind === "ekosistem") {
    for (const [x, z, s] of [[-2, -1, 1.4], [0, -2.2, 1.7], [1.8, -1, 1.3], [-2.4, 1, 1], [2.3, 1, 0.9]]) tree(x, z, 0, s);
    b.cyl(0.9, 0.9, 0.06, "#3d9fd6", 0.2, -0.04, 0.6, 24);
    for (const x of [-1.2, 1.3]) b.cyl(0.05, 0.07, 0.25, "#f5f0e1", x, 0.12, 1.6).ball(0.17, "#d9452f", x, 0.28, 1.6, 1, 0.55, 1);
    b.ball(0.18, "#f59e0b", 0.9, 1.9, 0).ball(0.12, "#f59e0b", 1.05, 2.05, 0).cone(0.05, 0.15, "#333", 1.2, 2.05, 0, 6, 0, 0, -Math.PI / 2);
  }
  if (kind === "api") for (let i = 0; i < 9; i++) {
    const x = Math.cos(i * 0.7) * 2.3, z = Math.sin(i * 0.7) * 2.1;
    if (i < 4) b.cyl(0.1, 0.14, 1.4, "#2b2320", x, 0.7, z); else tree(x, z, 0, 1.2);
  }
  if (kind === "mitigasi") {
    b.box(1.7, 1.9, 0.9, "#f26b1d", 0, 1, 0).box(1.3, 0.8, 0.25, "#d9540f", 0, 0.65, 0.55).box(0.7, 0.18, 0.2, "#14305c", 0, 2.05, 0);
    b.cyl(0.22, 0.22, 0.9, "#60a5fa", -1.6, 0.45, 0.6).box(0.8, 0.55, 0.4, "#ffffff", 1.7, 0.28, 0.6).box(0.34, 0.1, 0.42, "#dc2626", 1.7, 0.28, 0.6).box(0.1, 0.34, 0.42, "#dc2626", 1.7, 0.28, 0.6);
    b.cyl(0.14, 0.14, 0.8, "#1f2937", -1.2, 0.15, 1.8, 10, 0, 0, Math.PI / 2).cone(0.24, 0.3, "#facc15", -0.7, 0.15, 1.8, 12, 0, 0, Math.PI / 2);
  }
  return b.build();
}

const Lbl = ({ t, p }: { t: string; p: [number, number, number] }) => (
  <sprite position={p} scale={[1.7, 0.32, 1]}><spriteMaterial map={labelTexture(t)} depthTest={false} /></sprite>
);

function Animated({ kind }: { kind: Diorama }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const c = g.current;
    if (!c) return;
    if (kind === "air") c.children.forEach((m, i) => {
      const k = (t * 0.18 + i / 14) % 1;
      // menguap di danau → awan → hujan di gunung
      if (k < 0.35) m.position.set(1.6 + Math.sin(i) * 0.6, k * 9, 0.9 + Math.cos(i) * 0.5);
      else if (k < 0.65) m.position.set(1.6 - ((k - 0.35) / 0.3) * 3.6, 3.2, 0.9 - ((k - 0.35) / 0.3) * 1.9);
      else m.position.set(-2 + Math.sin(i) * 0.8, 3.2 - ((k - 0.65) / 0.35) * 2.6, -1 + Math.cos(i) * 0.6);
    });
    if (kind === "gempa") {
      const s = Math.max(0, Math.sin(t * 1.4));
      c.children[0].position.set(-1.45 + Math.sin(t * 30) * 0.04 * s, 0, 0);
      c.children[1].position.set(1.45 - Math.sin(t * 30) * 0.04 * s, s * 0.25, 0);
      c.children[2].scale.setScalar(0.4 + ((t * 0.8) % 1) * 2.4);
    }
    if (kind === "gunung") c.children.forEach((m, i) => {
      const k = (t * 0.3 + i / 12) % 1;
      m.position.set(Math.sin(i * 2) * k * 1.4, 2.7 + k * 2, Math.cos(i * 3) * k);
      m.scale.setScalar(0.5 + k * 1.6);
    });
    if (kind === "longsor") c.children.forEach((m, i) => {
      const k = (t * 0.3 + i / 10) % 1;
      m.position.set(-0.9 + (i % 4) * 0.25, 2.4 - k * 2.3, -2 + k * 3.2);
      m.rotation.x = k * 12;
    });
    if (kind === "tsunami") {
      const k = (t * 0.22) % 1;
      c.position.x = -3 + k * 3.4;
      c.scale.y = 0.4 + k * 1.3;
    }
  });
  const half = useMemo(() => {
    const make = (s: number) => {
      const b = new Builder();
      b.box(2.8, 0.7, 4.2, "#b45f34", 0, -0.5, 0).box(2.8, 0.35, 4.2, "#8a5a36", 0, 0.02, 0).box(2.8, 0.14, 4.2, "#6ea852", 0, 0.26, 0);
      b.box(0.7, 0.6, 0.7, "#f6e7c1", s * 0.2, 0.62, 0).cone(0.62, 0.4, "#b5432c", s * 0.2, 1.1, 0, 4, 0, Math.PI / 4);
      return b.build();
    };
    return [make(-1), make(1)];
  }, []);
  const dots = (n: number, r: number, color: string) => Array.from({ length: n }, (_, i) => (
    <mesh key={i}><sphereGeometry args={[r, 8, 6]} /><meshLambertMaterial color={color} /></mesh>
  ));
  if (kind === "air") return (
    <>
      <group ref={g}>{dots(14, 0.09, "#4cc3ff")}</group>
      {[0, 1, 2].map((i) => <mesh key={i} position={[-1.8 + i * 0.5, 3.35 + (i % 2) * 0.2, -0.9]}><sphereGeometry args={[0.45, 12, 10]} /><meshLambertMaterial color="#f1f5f9" transparent opacity={0.85} /></mesh>)}
      <Lbl t="Penguapan" p={[2.4, 1.5, 1.3]} /><Lbl t="Kondensasi" p={[-0.6, 4.1, -0.5]} /><Lbl t="Hujan" p={[-2.7, 2.3, 0]} />
    </>
  );
  if (kind === "gempa") return (
    <group ref={g}>
      <mesh geometry={half[0]} material={vertexMat} />
      <mesh geometry={half[1]} material={vertexMat} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.6}><ringGeometry args={[0.55, 0.62, 30]} /><meshBasicMaterial color="#ff3b1f" side={THREE.DoubleSide} /></mesh>
      <Lbl t="Patahan lempeng" p={[0, 2.2, 0]} />
    </group>
  );
  if (kind === "gunung") return (<><group ref={g}>{dots(12, 0.2, "#6b6360")}</group><Lbl t="Magma" p={[0, -0.1, 3.4]} /><Lbl t="Lava" p={[1.5, 1.6, 1.3]} /></>);
  if (kind === "longsor") return <group ref={g}>{dots(10, 0.14, "#7a5638")}</group>;
  if (kind === "tsunami") return (
    <>
      <Water y={0.02} x={-1.4} z={0} w={3.6} d={5} color="#1d8fc2" wade={false} />
      <group ref={g}><Wave length={4.4} /></group>
    </>
  );
  if (kind === "api") return (<><group position={[1.6, 0, 0.8]}><Flame scale={0.8} /></group><group position={[0.2, 0, 1.9]}><Flame scale={0.6} smoke={false} /></group><group position={[1.2, 0, 2]}><Flame scale={0.45} /></group></>);
  if (kind === "ekosistem") return <Drift count={25} color="#fff6a8" size={0.15} speed={0.2} opacity={0.9} />;
  return <><Lbl t="Tas Siaga" p={[0, 2.6, 0]} /><Lbl t="Air & P3K" p={[1.9, 1, 1]} /></>;
}

function Model({ kind }: { kind: Diorama }) {
  const g = useRef<THREE.Group>(null);
  const geo = useMemo(() => base(kind), [kind]);
  useFrame(({ clock, camera }) => {
    g.current!.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.55;
    camera.lookAt(0, 0.9, 0);
  });
  return (
    <group ref={g}>
      <mesh geometry={geo} material={vertexMat} />
      <Animated kind={kind} />
    </group>
  );
}

export function Encyclopedia({ onBack }: { onBack: () => void }) {
  const [id, setId] = useState(ENCYCLOPEDIA[0].id);
  const e = ENCYCLOPEDIA.find((x) => x.id === id)!;
  return (
    <Page title="Ensiklopedia IPAS" onBack={onBack} bg={keyart}>
      <div className="mx-auto max-w-5xl space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ENCYCLOPEDIA.map((x) => <button key={x.id} className={`chip-btn shrink-0 ${x.id === id ? "on" : ""}`} onClick={() => setId(x.id)}>{x.title}</button>)}
        </div>
        <div className="grid gap-3 landscape:grid-cols-[1.3fr_1fr]">
          <div className="h-[42vh] min-h-60 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-400 to-sky-100 landscape:h-[56vh]">
            <Canvas key={e.id} camera={{ position: [0, 4.2, 8.6], fov: 42 }} dpr={[1, 1.5]}>
              <hemisphereLight args={["#ffffff", "#6b5b45", 1.6]} />
              <directionalLight position={[4, 8, 5]} intensity={1.6} />
              <Model kind={e.diorama} />
            </Canvas>
          </div>
          <div className="card">
            <span className="tag">{e.cat}</span>
            <h3 className="title-font text-2xl">{e.title}</h3>
            <p className="mt-1 font-bold leading-relaxed">{e.text}</p>
            <h4 className="mt-3 font-black text-orange-600">💡 Tahukah kamu?</h4>
            <ul className="list-disc pl-5 text-sm">{e.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        </div>
      </div>
    </Page>
  );
}
