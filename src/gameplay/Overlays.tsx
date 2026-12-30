import { useEffect, useState } from "react";
import { NPCS } from "../characters/models";
import { MatchPicker, OrderPicker } from "../quiz/Widgets";
import { audio } from "../systems/AudioManager";
import type { Line, Step } from "../types";

/** DialogueManager: menampilkan percakapan baris demi baris. */
export function DialogueManager({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const l = lines[i];
  const name = l.who === "saya" ? "Kamu (Kadet GARDA)" : l.who === "radio" ? "📻 Radio Pusat Komando" : NPCS[l.who].name;
  const next = () => {
    audio.play("klik");
    if (i + 1 < lines.length) setI(i + 1);
    else onDone();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (["Enter", "Space", "KeyE"].includes(e.code) && !e.repeat) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 flex justify-center p-3" onClick={next}>
      <div className="dialogue">
        <div className="dialogue-name">{name}</div>
        <p className="text-base font-bold leading-snug text-[#0d2a57] sm:text-lg">{l.text}</p>
        <button className="mt-1 ml-auto block text-sm font-black text-orange-600">{i + 1 < lines.length ? "Lanjut ▶" : "Selesai ✔"} <span className="hidden sm:inline">(Enter)</span></button>
      </div>
    </div>
  );
}

type Challenge = Extract<Step, { t: "choose" | "sequence" | "match" }>;

export function ChallengeModal({ step, onSolved, onMistake, onClose }: { step: Challenge; onSolved: () => void; onMistake: () => void; onClose: () => void }) {
  const [fb, setFb] = useState<{ ok: boolean; why: string } | null>(null);
  const [round, setRound] = useState(0);
  const submit = (ok: boolean, why: string) => {
    setFb({ ok, why });
    audio.play(ok ? "benar" : "salah");
    if (!ok) onMistake();
  };
  return (
    <div className="overlay">
      <div className="panel max-w-xl">
        <div className="panel-head">
          <span>{step.t === "choose" ? "Ambil Keputusan" : "Tantangan IPAS"} · {step.title}</span>
          <button className="chip" onClick={onClose}>✕ Nanti</button>
        </div>
        <div className="panel-body">
          {step.t === "choose" && (
            <>
              <p className="mb-3 font-bold text-[#0d2a57]">{step.situation}</p>
              <div className="space-y-2">
                {step.options.map((o, i) => (
                  <button key={o.label} disabled={!!fb} className="opt" onClick={() => submit(o.ok, o.why)}>
                    <span className="num">{"ABC"[i]}</span>{o.label}
                  </button>
                ))}
              </div>
            </>
          )}
          {step.t === "sequence" && <OrderPicker key={round} items={step.items} locked={!!fb} onSubmit={(ok) => submit(ok, ok ? step.why : "Urutannya belum tepat. Pikirkan apa yang terjadi paling awal. " + step.why)} />}
          {step.t === "match" && <MatchPicker key={round} pairs={step.pairs} locked={!!fb} onSubmit={(ok) => submit(ok, ok ? step.why : "Ada pasangan yang belum cocok. Baca tiap istilah dengan teliti, lalu coba lagi.")} />}
          {fb && (
            <div className={`feedback ${fb.ok ? "ok" : "no"}`}>
              <b>{fb.ok ? "✅ Keputusan tepat!" : "💡 Coba pikirkan lagi"}</b>
              <p>{fb.why}</p>
              <button className="btn btn-navy mt-3 w-full" onClick={() => {
                if (fb.ok) onSolved();
                else { setFb(null); setRound(round + 1); }
              }}>
                {fb.ok ? "Lanjutkan Misi ▶" : "Coba Lagi ↻"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
