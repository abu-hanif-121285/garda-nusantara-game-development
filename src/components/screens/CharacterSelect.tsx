import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { Character, type Anim } from "../../characters/Character";
import { heroSpec } from "../../characters/models";
import keyart from "../../assets/keyart.jpg";
import { audio } from "../../systems/AudioManager";
import type { SaveData } from "../../systems/SaveManager";
import type { Gender } from "../../types";
import { Avatar } from "../Avatar";
import { Btn, Page } from "../ui";

const ANIMS: [Anim, string][] = [["idle", "Diam"], ["walk", "Jalan"], ["run", "Lari"], ["jump", "Lompat"], ["fall", "Jatuh"], ["land", "Mendarat"], ["interact", "Interaksi"], ["pickup", "Ambil"], ["talk", "Bicara"], ["rescue", "Selamatkan"]];
export const HELMETS = [
  { color: "#f26b1d", name: "Oranye", price: 0 },
  { color: "#f4c20d", name: "Kuning", price: 100 },
  { color: "#d93025", name: "Merah", price: 150 },
  { color: "#1f8f55", name: "Hijau", price: 200 },
  { color: "#f8fafc", name: "Putih Komandan", price: 400 },
];

function Model({ gender, helmet, active, anim, x }: { gender: Gender; helmet: string; active: boolean; anim: Anim; x: number }) {
  const g = useRef<THREE.Group>(null);
  const spec = useMemo(() => heroSpec(gender, helmet), [gender, helmet]);
  useFrame(({ clock }) => {
    g.current!.rotation.y = active ? Math.sin(clock.elapsedTime * 0.7) * 0.7 : 0;
  });
  return (
    <group position={[x, 0, 0]}>
      <group ref={g}><Character spec={spec} anim={active ? anim : "idle"} /></group>
      <mesh position-y={-0.08}>
        <cylinderGeometry args={[0.75, 0.85, 0.14, 28]} />
        <meshLambertMaterial color={active ? "#f26b1d" : "#1d3c70"} />
      </mesh>
    </group>
  );
}

export function CharacterSelect({ save, onChange, onConfirm, onBack }: { save: SaveData; onChange: (s: SaveData) => void; onConfirm: () => void; onBack: () => void }) {
  const [anim, setAnim] = useState<Anim>("idle");
  const sel = save.character;
  const pick = (g: Gender) => { audio.unlock(); audio.play("interaksi"); onChange({ ...save, character: g }); };
  return (
    <Page title="Pilih Karakter" onBack={onBack} bg={keyart} right={<span className="coin-pill">🪙 {save.coins}</span>}>
      <div className="mx-auto grid max-w-5xl gap-3 landscape:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="h-[38vh] min-h-56 rounded-2xl bg-gradient-to-b from-sky-300 to-sky-100 landscape:h-[52vh]">
            <Canvas camera={{ position: [0, 1.5, 4.4], fov: 38 }} dpr={[1, 1.5]} onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}>
              <hemisphereLight args={["#ffffff", "#7a6a55", 1.8]} />
              <directionalLight position={[3, 5, 4]} intensity={1.6} />
              <Model gender="l" helmet={save.helmet} active={sel === "l"} anim={anim} x={-0.95} />
              <Model gender="p" helmet={save.helmet} active={sel === "p"} anim={anim} x={0.95} />
            </Canvas>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Btn variant={sel === "l" ? "orange" : "navy"} onClick={() => pick("l")}><span className="flex items-center justify-center gap-2"><Avatar gender="l" size={44} />Kadet Laki-laki</span></Btn>
            <Btn variant={sel === "p" ? "orange" : "navy"} onClick={() => pick("p")}><span className="flex items-center justify-center gap-2"><Avatar gender="p" size={44} />Kadet Perempuan</span></Btn>
          </div>
        </div>
        <div className="space-y-3">
          <div className="card">
            <h3 className="font-black">Coba animasi</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ANIMS.map(([a, n]) => <button key={a} className={`chip-btn ${anim === a ? "on" : ""}`} onClick={() => setAnim(a)}>{n}</button>)}
            </div>
          </div>
          <div className="card">
            <h3 className="font-black">Warna helm (beli dengan koin)</h3>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {HELMETS.map((h) => {
                const owned = save.helmets.includes(h.color);
                return (
                  <button key={h.color} className={`chip-btn flex items-center gap-2 ${save.helmet === h.color ? "on" : ""}`} disabled={!owned && save.coins < h.price}
                    onClick={() => {
                      audio.unlock();
                      audio.play(owned ? "klik" : "ambil");
                      onChange(owned ? { ...save, helmet: h.color } : { ...save, coins: save.coins - h.price, helmets: [...save.helmets, h.color], helmet: h.color });
                    }}>
                    <span className="h-4 w-4 rounded-full border border-slate-400" style={{ background: h.color }} />
                    {h.name} {!owned && <span>· 🪙{h.price}</span>}
                  </button>
                );
              })}
            </div>
          </div>
          <Btn variant="orange" className="w-full text-lg" onClick={() => { onChange({ ...save, chosenCharacter: true }); onConfirm(); }}>Pilih & Lanjut ▶</Btn>
        </div>
      </div>
    </Page>
  );
}
