import { Canvas } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Anim } from "../characters/Character";
import { heroSpec } from "../characters/models";
import { getRegion } from "../data/regions";
import { buildWorld, NPC_POS, SPAWN } from "../environments/worlds";
import { getGoals, getInteractables, key, stepDone, stepTotal, type Interactable } from "../missions/MissionManager";
import { QuizManager } from "../quiz/QuizManager";
import { RegionScene } from "../scenes/RegionScene";
import { audio } from "../systems/AudioManager";
import { input, isTouchDevice, playerState, resetInput } from "../systems/input";
import type { Checkpoint, SaveData, Settings } from "../systems/SaveManager";
import type { Line, Mission, NpcId } from "../types";
import { SettingsForm } from "../components/SettingsForm";
import { requestLandscape } from "../utils/screen";
import { Compass, FpsCounter, Minimap } from "./HUD";
import { ChallengeModal, DialogueManager } from "./Overlays";
import type { Sim } from "./PlayerController";
import { TouchControls } from "./TouchControls";

const CHAT: Record<NpcId, string> = {
  komandan: "Tetap waspada, Kadet. Ikuti tanda panah kuning menuju tujuanmu.",
  petugas: "Ingat: aman diri, aman lingkungan, baru menolong.",
  kades: "Terima kasih sudah membantu desa kami. Gotong royong membuat kita kuat.",
  guru: "Belajar tentang alam membuat kita lebih siap menghadapi bencana.",
  anak: "Kak, aku sudah tahu nomor darurat: 112!",
  warga: "Di rumah, kami sudah menyiapkan tas siaga.",
};

type Overlay = { type: "dialog"; lines: Line[]; npc: NpcId | null; mark?: string } | { type: "challenge" } | null;

interface Props {
  mission: Mission;
  save: SaveData;
  checkpoint: Checkpoint | null;
  onCheckpoint: (c: Checkpoint) => void;
  onSettings: (s: Settings) => void;
  onFinish: (score: number, correct: number) => void;
  onExit: () => void;
  onRestart: () => void;
}

export function GameScreen({ mission, save, checkpoint, onCheckpoint, onSettings, onFinish, onExit, onRestart }: Props) {
  const region = getRegion(mission.region);
  const world = useMemo(() => buildWorld(mission.region), [mission.region]);
  const spec = useMemo(() => heroSpec(save.character, save.helmet), [save.character, save.helmet]);
  const touch = useMemo(isTouchDevice, []);
  const resumed = checkpoint && checkpoint.missionId === mission.id ? checkpoint : null;

  const [step, setStep] = useState(resumed?.step ?? 0);
  const [done, setDone] = useState(() => new Set(resumed?.done ?? []));
  const [mistakes, setMistakes] = useState(resumed?.mistakes ?? 0);
  const [openDoors, setOpenDoors] = useState(() => new Set<string>());
  const [near, setNear] = useState<Interactable | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(() => ({
    type: "dialog", npc: null,
    lines: [{ who: "radio", text: resumed ? `Melanjutkan misi "${mission.name}". Siap bertugas kembali!` : `Laporan masuk! ${mission.briefing}` }],
  }));
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<"play" | "quiz" | "reflect">(resumed && resumed.step >= mission.steps.length ? "quiz" : "play");
  const [toast, setToast] = useState<{ title: string; text: string; id: number } | null>(null);
  const [timer, setTimer] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [portrait, setPortrait] = useState(() => window.innerHeight > window.innerWidth);
  const sim = useRef<Sim>({ frozen: true, action: null, colliders: [], interactables: [], trail: [], shake: 0 });
  const busy = useRef(false);
  const timeouts = useRef<number[]>([]);
  const current = mission.steps[step];
  const frozen = paused || !!overlay || phase !== "play" || (touch && portrait);
  const goals = useMemo(() => (phase === "play" ? getGoals(mission, step, done) : []), [mission, step, done, phase]);

  const later = (fn: () => void, ms: number) => timeouts.current.push(window.setTimeout(fn, ms));
  const notify = useCallback((title: string, text: string) => setToast({ title, text, id: Date.now() }), []);

  // ——— sinkronisasi simulasi ———
  sim.current.frozen = frozen;
  sim.current.interactables = useMemo(() => getInteractables(mission, step, done, world, openDoors), [mission, step, done, world, openDoors]);
  sim.current.colliders = useMemo(
    () => [
      ...world.colliders,
      ...world.doors.filter((d) => !openDoors.has(d.id)).map((d) => ({ x: d.x, z: d.z, hw: d.w / 2, hd: 0.16, h: 3 })),
      ...Object.values(NPC_POS).map(([x, z]) => ({ x, z, hw: 0.25, hd: 0.25, h: 1.9 })),
    ],
    [world, openDoors],
  );

  useEffect(() => {
    resetInput();
    input.yaw = 0;
    input.pitch = 0.32;
    Object.assign(playerState, { x: 0, y: 0, z: 26, heading: Math.PI });
    audio.setAmbient(region.sounds);
    audio.play("radio");
    const t = timeouts.current;
    return () => { audio.setAmbient([]); t.forEach(clearTimeout); resetInput(); };
  }, [region]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "Escape") { if (phase === "play") setPaused((p) => !p); return; }
      if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
      if (sim.current.frozen) return;
      input.keys.add(e.code);
      if (e.code === "Space" && !e.repeat) input.jumpQueued = true;
      if (e.code === "KeyE" && !e.repeat) input.interactQueued = true;
    };
    const up = (e: KeyboardEvent) => input.keys.delete(e.code);
    const blur = () => input.keys.clear();
    const size = () => setPortrait(window.innerHeight > window.innerWidth);
    const hidden = () => document.hidden && phase === "play" && setPaused(true);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [phase]);

  useEffect(() => { if (frozen) { input.keys.clear(); input.joyX = input.joyY = 0; input.jumpQueued = false; } }, [frozen]);

  // simpan titik lanjut
  useEffect(() => {
    onCheckpoint({ missionId: mission.id, step, done: [...done], mistakes });
  }, [step, done, mistakes]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5200);
    return () => clearTimeout(t);
  }, [toast]);

  const advance = useCallback(() => {
    audio.play("benar");
    setStep((s) => s + 1);
  }, []);

  // cek penyelesaian tahap
  useEffect(() => {
    if (phase !== "play" || overlay) return;
    if (!current) {
      const t = setTimeout(() => { audio.play("sukses"); setPhase("quiz"); }, 900);
      return () => clearTimeout(t);
    }
    if (current.t !== "rescue" && current.t !== "drill" && stepDone(done, step, current) >= stepTotal(current)) {
      const t = setTimeout(advance, 650);
      return () => clearTimeout(t);
    }
  }, [done, step, current, overlay, phase, advance]);

  // simulasi gempa / peringatan (drill)
  useEffect(() => {
    if (current?.t !== "drill") return;
    setTimer(current.seconds);
  }, [current]);

  useEffect(() => {
    if (current?.t !== "drill" || frozen) return;
    audio.play("gempa");
    if (mission.region === "tsunami") audio.play("sirene");
    sim.current.shake = 1.6;
    const t = setInterval(() => {
      if (busy.current) return;
      setTimer((v) => {
        if (v <= 1) {
          audio.play("salah");
          setMistakes((m) => m + 1);
          notify("Waktu habis!", `Tenang, coba lagi. Ikuti panah menuju ${current.label}. ${current.why}`);
          return current.seconds;
        }
        if (v % 3 === 0) { sim.current.shake = 1.1; audio.play("gempa"); }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [current, frozen, mission.region, notify]);

  // gempa susulan ringan
  useEffect(() => {
    if (mission.region !== "gempa" || frozen) return;
    const t = setInterval(() => { sim.current.shake = 0.7; audio.play("gempa"); }, 26000);
    return () => clearInterval(t);
  }, [mission.region, frozen]);

  const onMove = (x: number, z: number) => {
    if (!current || busy.current) return;
    if (current.t === "drill" && Math.hypot(x - current.pos[0], z - current.pos[1]) < 2.2) {
      busy.current = true;
      sim.current.shake = 0.8;
      sim.current.action = { anim: "pickup", until: performance.now() + 1600 };
      notify("Berhasil berlindung!", current.why);
      later(() => { busy.current = false; advance(); }, 1700);
    }
    if (current.t === "rescue" && stepDone(done, step, current) >= current.victims.length && Math.hypot(x - current.safe[0], z - current.safe[1]) < 4.2) {
      busy.current = true;
      notify("Semua warga selamat! 🎉", `Mereka sudah berada di ${current.safeName}. Selalu lapor agar petugas tahu siapa saja yang sudah aman.`);
      later(() => { busy.current = false; advance(); }, 700);
    }
  };
  // fungsi terbaru selalu dipakai oleh game loop
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  const act = (anim: Anim, ms: number, effect: () => void) => {
    busy.current = true;
    sim.current.action = { anim, until: performance.now() + ms };
    later(() => { busy.current = false; effect(); }, ms * 0.75);
  };
  const mark = (id: string) => setDone((d) => new Set(d).add(id));

  const onInteract = (it: Interactable) => {
    if (busy.current) return;
    if (it.kind === "door") {
      const id = it.id.slice(5);
      const d = world.doors.find((x) => x.id === id)!;
      // jangan menutup pintu saat pemain berdiri di ambangnya
      if (openDoors.has(id) && Math.abs(playerState.z - d.z) < 0.7 && Math.abs(playerState.x - d.x) < d.w / 2 + 0.4) return;
      audio.play("pintu");
      act("interact", 350, () => setOpenDoors((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; }));
      return;
    }
    if (it.kind === "npc") {
      const npc = it.npc!;
      audio.play(npc === "komandan" ? "radio" : "interaksi");
      if (current?.t === "talk" && current.npc === npc) setOverlay({ type: "dialog", lines: current.lines, npc, mark: key(step, 0) });
      else setOverlay({ type: "dialog", lines: [{ who: npc, text: CHAT[npc] }], npc });
      return;
    }
    if (!current) return;
    if (it.kind === "panel") {
      audio.play("interaksi");
      setOverlay({ type: "challenge" });
      return;
    }
    const i = it.index!;
    if (current.t === "collect") act("pickup", 800, () => { audio.play("ambil"); mark(it.id); notify(`Didapat: ${current.items[i].label}`, current.items[i].fact); });
    if (current.t === "observe") act("interact", 800, () => { audio.play("interaksi"); mark(it.id); notify(`🔎 ${current.points[i].label}`, current.points[i].fact); });
    if (current.t === "act") {
      audio.play("interaksi");
      act(current.kind === "tanam" || current.kind === "bersih" ? "pickup" : "rescue", 1300, () => { audio.play("ambil"); mark(it.id); notify(current.targets[i].label, current.targets[i].fact); });
    }
    if (current.t === "rescue") {
      audio.play("radio");
      act("rescue", 1200, () => { mark(it.id); notify(current.victims[i].name, `“${current.victims[i].say}” — Antar ke ${current.safeName} setelah semua ditolong.`); });
    }
  };
  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;
  const stableMove = useCallback((x: number, z: number) => onMoveRef.current(x, z), []);
  const stableInteract = useCallback((i: Interactable) => onInteractRef.current(i), []);

  // ——— kamera: geser mouse / layar ———
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const camDown = (e: React.PointerEvent) => {
    if (frozen) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const camMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const sens = save.settings.sensitivity;
    input.yaw -= (e.clientX - d.x) * 0.006 * sens;
    input.pitch = Math.min(1.15, Math.max(0.06, input.pitch + (e.clientY - d.y) * 0.004 * sens));
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const camUp = () => { drag.current = null; };

  const q = save.settings.quality;
  const dpr = q === "low" ? 0.7 : Math.min(window.devicePixelRatio || 1, q === "medium" ? 1.2 : 1.75);
  const total = current ? stepTotal(current) : 0;
  const doneNow = current ? stepDone(done, step, current) : 0;
  const objective = !current ? "Misi lapangan selesai!" : current.t === "rescue" && doneNow >= total ? `Antar warga ke ${current.safeName}` : current.text;
  const talking = overlay?.type === "dialog" ? overlay.npc : null;
  if (talking) sim.current.action = { anim: "talk", until: Number.MAX_SAFE_INTEGER };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1f45] select-none">
      <div className="absolute inset-0 touch-none" data-testid="camera-area" onPointerDown={camDown} onPointerMove={camMove} onPointerUp={camUp} onPointerCancel={camUp}
        onWheel={(e) => { input.dist = Math.min(12, Math.max(4, input.dist + Math.sign(e.deltaY) * 0.6)); }}>
        <Canvas shadows={q === "high"} dpr={dpr} camera={{ fov: 58, near: 0.3, far: 220, position: [0, 5, 34] }} gl={{ antialias: q !== "low", powerPreference: "high-performance" }}>
          <RegionScene region={region} world={world} mission={mission} step={step} done={done} openDoors={openDoors} talking={talking} quality={q} spec={spec} sim={sim}
            onNear={setNear} onInteract={stableInteract} onMove={stableMove} />
        </Canvas>
      </div>

      {phase === "play" && (
        <>
          <div className="hud-card">
            <div className="text-[11px] font-black tracking-wide text-orange-300 uppercase">{mission.id === "final" ? "Misi Final" : `Misi ${mission.num}`} · {mission.name}</div>
            <div className="font-extrabold leading-tight" data-testid="objective">{objective}{total > 1 && <span className="ml-1 text-yellow-300">({doneNow}/{total})</span>}</div>
            <div className="mt-1 flex gap-1">
              {mission.steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded ${i < step ? "bg-green-400" : i === step ? "bg-orange-400" : "bg-white/25"}`} />)}
            </div>
          </div>
          <div className="hud-right">
            <div className="flex gap-2">
              <button className="round-btn" aria-label="Suara" onClick={() => onSettings({ ...save.settings, muted: !save.settings.muted })}>{save.settings.muted ? "🔇" : "🔊"}</button>
              <button className="round-btn" aria-label="Jeda" onClick={() => { audio.play("klik"); setPaused(true); }}>⏸</button>
            </div>
            <Minimap world={world} goals={goals} />
          </div>
          <Compass goals={goals} />
          {current?.t === "drill" && <div className="drill">⚠️ {timer} detik</div>}
          {!touch && near && !frozen && <div className="prompt"><kbd>E</kbd> {near.label}</div>}
          {touch && near && !frozen && <div className="prompt prompt-touch">✋ {near.label}</div>}
          {!touch && <div className="keys-hint">WASD gerak · Shift lari · Spasi lompat · E interaksi · Geser mouse: kamera · Esc jeda</div>}
          {touch && !overlay && !paused && <TouchControls actionLabel={near?.label ?? null} />}
        </>
      )}

      {toast && phase === "play" && !overlay && (
        <div className="toast" key={toast.id} onClick={() => setToast(null)}>
          <b>{toast.title}</b>
          <span>{toast.text}</span>
        </div>
      )}
      {save.settings.fps && <FpsCounter />}

      {overlay?.type === "dialog" && !paused && (
        <DialogueManager lines={overlay.lines} onDone={() => { if (overlay.mark) mark(overlay.mark); sim.current.action = null; input.interactQueued = false; setOverlay(null); }} />
      )}
      {overlay?.type === "challenge" && !paused && current && (current.t === "choose" || current.t === "sequence" || current.t === "match") && (
        <ChallengeModal step={current} onMistake={() => setMistakes((m) => m + 1)} onClose={() => setOverlay(null)}
          onSolved={() => { mark(key(step, 0)); setOverlay(null); }} />
      )}

      {paused && phase === "play" && (
        <div className="overlay">
          <div className="panel max-w-md">
            <div className="panel-head"><span>⏸ Permainan Dijeda</span><span className="chip">{region.name}</span></div>
            <div className="panel-body space-y-2">
              <button className="btn btn-orange w-full" onClick={() => setPaused(false)}>▶ Lanjutkan</button>
              <button className="btn btn-navy w-full" onClick={() => { input.warp = [...SPAWN]; setPaused(false); }}>🚁 Kembali ke Titik Awal (jika tersangkut)</button>
              <button className="btn btn-navy w-full" onClick={onRestart}>↻ Ulangi Misi</button>
              <button className="btn btn-navy w-full" onClick={onExit}>🏠 Simpan & Kembali ke Menu</button>
              <details className="rounded-xl bg-slate-100 p-3 text-[#0d2a57]">
                <summary className="cursor-pointer font-black">📋 Tujuan misi</summary>
                <ul className="mt-1 list-disc pl-5 text-sm">{mission.goals.map((g) => <li key={g}>{g}</li>)}</ul>
              </details>
              <SettingsForm settings={save.settings} onChange={onSettings} compact />
            </div>
          </div>
        </div>
      )}

      {phase === "quiz" && (
        <QuizManager title={mission.name} questions={mission.quiz} onFinish={(c) => { setCorrect(c); setPhase("reflect"); }} />
      )}
      {phase === "reflect" && (
        <div className="overlay">
          <div className="panel max-w-lg">
            <div className="panel-head"><span>🌱 Refleksi</span><span className="chip">{correct}/{mission.quiz.length} benar</span></div>
            <div className="panel-body text-center text-[#0d2a57]">
              <p className="text-lg font-extrabold">{mission.reflection}</p>
              <p className="mt-2 text-sm">Pikirkan sejenak, lalu ceritakan kepada guru atau temanmu.</p>
              {correct * 2 >= mission.quiz.length ? (
                <button className="btn btn-orange mt-4 w-full" onClick={() => {
                  const score = Math.round((correct / mission.quiz.length) * 80 + Math.max(0, 20 - mistakes * 5));
                  onFinish(score, correct);
                }}>Selesaikan Misi 🏁</button>
              ) : (
                <>
                  <p className="mt-3 rounded-lg bg-amber-100 p-2 text-sm font-bold">Jawab minimal setengah soal dengan benar. Ingat pembahasannya, lalu coba lagi!</p>
                  <button className="btn btn-orange mt-3 w-full" onClick={() => { setCorrect(0); setPhase("quiz"); }}>Ulangi Kuis ↻</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {touch && portrait && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-[#0b1f45]/95 p-8 text-center text-white">
          <div className="rotate-anim text-6xl">📱</div>
          <p className="text-xl font-black">Putar perangkatmu ke posisi mendatar (landscape)</p>
          <button className="btn btn-orange" onClick={requestLandscape}>⛶ Layar Penuh</button>
          <button className="btn btn-navy" onClick={onExit}>Kembali ke Menu</button>
        </div>
      )}
    </div>
  );
}
