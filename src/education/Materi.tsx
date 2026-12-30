import { useState } from "react";
import keyart from "../assets/keyart.jpg";
import { REGIONS } from "../data/regions";
import { missionsOf } from "../progression/ProgressManager";
import { Page } from "../components/ui";

const FLOW = ["Materi pengantar", "Penjelasan konsep", "Observasi", "Simulasi", "Tantangan", "Keputusan", "Kuis", "Pembahasan", "Refleksi"];

export function Materi({ onBack }: { onBack: () => void }) {
  const [i, setI] = useState(0);
  const r = REGIONS[i];
  return (
    <Page title="Materi IPAS Kelas 6" onBack={onBack} bg={keyart}>
      <div className="mx-auto max-w-4xl space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {REGIONS.map((x, n) => <button key={x.id} className={`chip-btn shrink-0 ${n === i ? "on" : ""}`} onClick={() => setI(n)}>{x.icon} {x.short}</button>)}
        </div>
        <div className="card">
          <h3 className="title-font text-2xl">{r.name}</h3>
          <p className="font-bold">{r.intro}</p>
          <div className="mt-2 flex flex-wrap gap-1">{r.topics.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        </div>
        {missionsOf(r.id).flatMap((m) => m.material).map((m) => (
          <details key={m.title} className="card" open>
            <summary className="cursor-pointer font-black">{m.title}</summary>
            <p className="mt-1 text-sm leading-relaxed">{m.text}</p>
          </details>
        ))}
        <div className="card text-sm">
          <b>Alur belajar dalam setiap misi</b>
          <p className="font-bold">{FLOW.join(" → ")}</p>
          <p className="mt-2 text-xs opacity-80">Untuk guru: materi disusun mengacu pada tema IPAS Fase C (bumi dan perubahannya, serta hubungan makhluk hidup dengan lingkungan). Silakan cocokkan kembali dengan Capaian Pembelajaran terbaru dan ATP sekolah.</p>
        </div>
      </div>
    </Page>
  );
}
