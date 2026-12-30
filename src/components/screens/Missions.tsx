import { finalMission } from "../../data/missions";
import { FINAL_REGION, getRegion, REGIONS } from "../../data/regions";
import keyart from "../../assets/keyart.jpg";
import { isUnlocked, missionsOf, regionDone, regionUnlocked } from "../../progression/ProgressManager";
import { audio } from "../../systems/AudioManager";
import type { SaveData } from "../../systems/SaveManager";
import type { Mission, RegionId } from "../../types";
import { Btn, Page } from "../ui";

export function RegionSelect({ save, onPick, onBack }: { save: SaveData; onPick: (r: RegionId) => void; onBack: () => void }) {
  const finalOpen = isUnlocked(save, finalMission);
  return (
    <Page title="Peta Wilayah Misi" onBack={onBack} bg={keyart}>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-3">
        {REGIONS.map((r, i) => {
          const open = regionUnlocked(save, r.id);
          const n = missionsOf(r.id).filter((m) => save.missions[m.id]).length;
          return (
            <button key={r.id} className={`bigcard ${open ? "" : "locked"}`} onClick={() => { audio.play(open ? "klik" : "salah"); onPick(r.id); }}>
              <img src={r.image} alt="" />
              <span className="tag absolute top-2 left-2">Wilayah {i + 1}</span>
              <span className="absolute top-2 right-2 text-2xl">{regionDone(save, r.id) ? "✅" : open ? "" : "🔒"}</span>
              <span className="info"><b>{r.name}</b><small>{n}/3 misi selesai</small></span>
            </button>
          );
        })}
      </div>
      <div className="card mx-auto mt-3 flex max-w-5xl flex-wrap items-center gap-3">
        <span className="text-3xl">🇮🇩</span>
        <div className="flex-1">
          <b className="title-font text-xl">OPERASI NUSANTARA BERSATU</b>
          <p className="text-sm">Misi final: latihan terpadu enam wilayah. {finalOpen ? "Siap dijalankan!" : "Selesaikan 18 misi untuk membukanya."}</p>
        </div>
        <Btn variant="orange" disabled={!finalOpen} onClick={() => onPick("final")}>{finalOpen ? "Mulai Misi Final ▶" : "🔒 Terkunci"}</Btn>
      </div>
    </Page>
  );
}

export function MissionSelect({ save, region, onPick, onBack }: { save: SaveData; region: RegionId; onPick: (m: Mission) => void; onBack: () => void }) {
  const r = region === "final" ? FINAL_REGION : getRegion(region);
  const list = missionsOf(region);
  const open = regionUnlocked(save, region);
  return (
    <Page title={r.name} onBack={onBack} bg={r.image}>
      <div className="mx-auto max-w-3xl space-y-3">
        <p className="text-center font-bold text-white">{r.intro}</p>
        {!open && <div className="card text-center font-bold">🔒 Wilayah ini masih terkunci. Selesaikan wilayah sebelumnya, atau guru dapat mengaktifkan Mode Guru di Pengaturan.</div>}
        {list.map((m) => {
          const rec = save.missions[m.id];
          const can = isUnlocked(save, m);
          return (
            <div key={m.id} className="card flex items-center gap-3">
              <div className="num !h-11 !w-11 text-lg">{m.id === "final" ? "★" : m.num}</div>
              <div className="flex-1">
                <b className="text-lg">{m.name}</b>
                <p className="text-sm">{m.desc}</p>
                <p className="text-xs font-black text-orange-600">+{m.reward.xp} XP · +{m.reward.coins} koin {rec && <span className="ml-2">{"⭐".repeat(rec.stars)} skor {rec.score}</span>}</p>
              </div>
              <Btn variant={rec ? "navy" : "orange"} disabled={!can} onClick={() => onPick(m)}>{!can ? "🔒" : rec ? "Ulangi" : "Main ▶"}</Btn>
            </div>
          );
        })}
      </div>
    </Page>
  );
}

export function Briefing({ mission, onStart, onBack }: { mission: Mission; onStart: () => void; onBack: () => void }) {
  const r = getRegion(mission.region);
  return (
    <Page title={`Briefing · ${mission.name}`} onBack={onBack} bg={r.image}>
      <div className="mx-auto grid max-w-5xl gap-3 md:grid-cols-2">
        <div className="space-y-3">
          <div className="radio-card">
            <b>📻 Pusat Komando GARDA · ID {mission.id.toUpperCase()}</b>
            <p>{mission.briefing}</p>
          </div>
          <div className="card">
            <h3 className="font-black">🎯 Tujuan misi</h3>
            <ul className="mt-1 list-disc pl-5 text-sm font-bold">{mission.goals.map((g) => <li key={g}>{g}</li>)}</ul>
            <p className="mt-2 text-xs font-black text-orange-600">Hadiah: hingga {mission.reward.xp} XP dan {mission.reward.coins} koin</p>
          </div>
        </div>
        <div className="space-y-3">
          {mission.material.map((m) => (
            <div key={m.title} className="card">
              <span className="tag">Materi IPAS</span>
              <h3 className="mt-1 font-black">{m.title}</h3>
              <p className="text-sm leading-relaxed">{m.text}</p>
            </div>
          ))}
          <Btn variant="orange" className="w-full text-lg" onClick={onStart}>Berangkat ke Lokasi 🚁</Btn>
        </div>
      </div>
    </Page>
  );
}
