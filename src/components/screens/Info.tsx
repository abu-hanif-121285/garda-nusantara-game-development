import keyart from "../../assets/keyart.jpg";
import { MISSIONS } from "../../data/missions";
import { getRegion } from "../../data/regions";
import { ACHIEVEMENTS, BADGES, completedCount, finalTitle, levelOf, rankOf, totalStars, type Achievement } from "../../progression/ProgressManager";
import type { SaveData, Settings } from "../../systems/SaveManager";
import type { Mission } from "../../types";
import { Avatar } from "../Avatar";
import { SettingsForm } from "../SettingsForm";
import { Btn, Credit, Logo, Page } from "../ui";

export function Achievements({ save, onBack }: { save: SaveData; onBack: () => void }) {
  const grid = (list: Achievement[]) => (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {list.map((b) => (
        <div key={b.id} className={`card text-center ${b.got(save) ? "" : "opacity-55 grayscale"}`}>
          <div className="text-4xl">{b.icon}</div>
          <b className="block text-sm">{b.name}</b>
          <small>{b.got(save) ? "✅ Diraih" : b.desc}</small>
        </div>
      ))}
    </div>
  );
  return (
    <Page title="Prestasi" onBack={onBack} bg={keyart}>
      <div className="mx-auto max-w-4xl space-y-3">
        <h3 className="title-font text-xl text-white">Lencana</h3>
        {grid(BADGES)}
        <h3 className="title-font text-xl text-white">Achievement</h3>
        {grid(ACHIEVEMENTS)}
        <h3 className="title-font text-xl text-white">Rekap Misi ({completedCount(save)}/{MISSIONS.length})</h3>
        <div className="card divide-y divide-slate-200">
          {MISSIONS.map((m) => {
            const r = save.missions[m.id];
            return (
              <div key={m.id} className="flex items-center justify-between gap-2 py-1 text-sm">
                <span className="font-bold">{m.num}. {m.name}</span>
                <span className="shrink-0">{r ? `${"⭐".repeat(r.stars)} · ${r.score}` : "—"}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Page>
  );
}

export function Profile({ save, onBack, onCharacter }: { save: SaveData; onBack: () => void; onCharacter: () => void }) {
  const fin = save.missions.final;
  const stats: [string, string | number][] = [["Level", levelOf(save.xp)], ["Total XP", save.xp], ["Koin", save.coins], ["Misi selesai", `${completedCount(save)}/${MISSIONS.length}`], ["Bintang", `${totalStars(save)}/${MISSIONS.length * 3}`], ["Lencana", `${BADGES.filter((b) => b.got(save)).length}/${BADGES.length}`]];
  return (
    <Page title="Profil Penyelamat" onBack={onBack} bg={keyart}>
      <div className="card mx-auto max-w-lg text-center">
        <Avatar gender={save.character} size={132} className="mx-auto mb-2 !rounded-3xl !border-4 !border-orange-500" />
        <h3 className="title-font text-2xl">{fin ? finalTitle(fin.score) : rankOf(save.xp)}</h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {stats.map(([k, v]) => <div key={k} className="rounded-xl bg-slate-100 p-2"><b className="block text-xl">{v}</b><small>{k}</small></div>)}
        </div>
        <Btn variant="orange" className="mt-3 w-full" onClick={onCharacter}>Ganti Karakter / Helm</Btn>
      </div>
    </Page>
  );
}

export function SettingsScreen({ save, onChange, onReset, onBack }: { save: SaveData; onChange: (s: Settings) => void; onReset: () => void; onBack: () => void }) {
  return (
    <Page title="Pengaturan" onBack={onBack} bg={keyart}>
      <div className="card mx-auto max-w-lg space-y-4">
        <SettingsForm settings={save.settings} onChange={onChange} />
        <Btn className="w-full" onClick={() => window.confirm("Hapus semua progres permainan?") && onReset()}>🗑️ Hapus Progres</Btn>
      </div>
    </Page>
  );
}

export function About({ onBack, credits }: { onBack: () => void; credits?: boolean }) {
  return (
    <Page title={credits ? "Credit" : "Tentang Game"} onBack={onBack} bg={keyart}>
      <div className="card mx-auto max-w-2xl text-center">
        {credits ? (
          <>
            <p className="font-bold">Gagasan, desain permainan, dan pembuat</p>
            <p className="credit-big">CREATED BY WIYANTO ABU HANIF</p>
            <p className="mt-3 text-sm">Model 3D, animasi, dan audio dibuat secara prosedural. Ilustrasi menu dan wilayah dibuat dengan bantuan AI. Teknologi: React, TypeScript, Vite, Three.js, React Three Fiber, Tailwind CSS. Huruf: Lilita One dan Nunito (SIL Open Font License).</p>
          </>
        ) : (
          <>
            <p className="font-bold">GARDA NUSANTARA: Disaster Rescue Mission adalah game petualangan 3D untuk belajar IPAS kelas 6. Kamu menjadi kadet penyelamat, menjelajahi enam wilayah, menyelesaikan 18 misi dan satu misi final.</p>
            <div className="mt-3 rounded-xl bg-slate-100 p-3 text-left text-sm">
              <p><b>PC:</b> WASD gerak · Mouse (tahan & geser) kamera · Spasi lompat · Shift lari · E interaksi · Esc jeda</p>
              <p><b>Android:</b> joystick, geser layar untuk kamera, tombol Aksi, Lari, Lompat, dan Jeda. Gunakan posisi landscape.</p>
            </div>
            <p className="mt-3 text-sm">Ingat: ini simulasi belajar. Saat bencana sungguhan, ikuti arahan orang dewasa dan petugas resmi (nomor darurat 112).</p>
            <p className="credit-big">CREATED BY WIYANTO ABU HANIF</p>
          </>
        )}
      </div>
    </Page>
  );
}

export function ExitScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="page items-center justify-center gap-4 p-4 text-center" style={{ backgroundImage: `linear-gradient(rgba(8,30,70,.8),rgba(8,30,70,.9)),url(${keyart})` }}>
      <Logo small />
      <p className="text-xl font-black text-white">Terima kasih sudah bermain!<br />Progresmu sudah tersimpan. Kamu boleh menutup tab ini.</p>
      <Btn variant="orange" onClick={onBack}>Kembali ke Menu</Btn>
      <Credit />
    </div>
  );
}

export interface ResultData { mission: Mission; score: number; correct: number; stars: number; gainXp: number; gainCoins: number; badges: Achievement[]; levelUp: boolean }

export function ResultScreen({ data, save, onNext, onRetry, onMenu }: { data: ResultData; save: SaveData; onNext: (() => void) | null; onRetry: () => void; onMenu: () => void }) {
  const final = data.mission.id === "final";
  const r = getRegion(data.mission.region);
  return (
    <div className="page" style={{ backgroundImage: `linear-gradient(rgba(8,30,70,.7),rgba(8,30,70,.92)),url(${final ? keyart : r.image})` }}>
      <main className="page-body flex">
        <div className="panel m-auto max-w-lg">
          <div className="panel-head justify-center"><span>{final ? "🎓 Permainan Tamat!" : "🎉 Misi Berhasil!"}</span></div>
          <div className="panel-body text-center text-[#0d2a57]">
            <b className="text-lg">{data.mission.name}</b>
            <div className="stars">{[1, 2, 3].map((n) => <span key={n} style={{ animationDelay: `${n * 0.2}s` }} className={n <= data.stars ? "" : "off"}>★</span>)}</div>
            {final && <div className="my-2 rounded-xl bg-amber-100 p-3"><small className="font-bold">Gelar akhirmu</small><p className="title-font text-2xl text-orange-600">{finalTitle(data.score)}</p></div>}
            <div className="grid grid-cols-4 gap-2">
              {[["Skor", data.score], ["Benar", `${data.correct}/${data.mission.quiz.length}`], ["XP", `+${data.gainXp}`], ["Koin", `+${data.gainCoins}`]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-slate-100 p-2"><b className="block text-xl">{v}</b><small>{k}</small></div>
              ))}
            </div>
            {data.levelUp && <p className="mt-2 font-black text-green-600">⬆ Naik ke Level {levelOf(save.xp)} — {rankOf(save.xp)}!</p>}
            {data.badges.map((b) => <p key={b.id} className="mt-2 rounded-lg bg-yellow-100 p-2 font-black">{b.icon} Lencana baru: {b.name}</p>)}
            {data.gainXp === 0 && <p className="mt-2 text-xs">XP dan koin hanya bertambah bila skormu lebih baik dari sebelumnya.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {onNext && <Btn variant="orange" className="w-full" onClick={onNext}>Misi Berikutnya ▶</Btn>}
              <Btn className="flex-1" onClick={onRetry}>↻ Ulangi</Btn>
              <Btn className="flex-1" onClick={onMenu}>🏠 Menu</Btn>
            </div>
          </div>
        </div>
      </main>
      <Credit className="shrink-0 py-2" />
    </div>
  );
}
