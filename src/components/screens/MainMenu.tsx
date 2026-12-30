import keyart from "../../assets/keyart.jpg";
import { REGIONS } from "../../data/regions";
import { levelOf, rankOf, regionDone, regionUnlocked, XP_PER_LEVEL } from "../../progression/ProgressManager";
import { audio } from "../../systems/AudioManager";
import type { SaveData } from "../../systems/SaveManager";
import type { RegionId } from "../../types";
import { toggleFullscreen } from "../../utils/screen";
import { Avatar } from "../Avatar";
import { Credit, Logo } from "../ui";

export type MenuAction = "mulai" | "lanjut" | "wilayah" | "materi" | "ensiklopedia" | "prestasi" | "pengaturan" | "keluar" | "profil" | "tentang" | "kredit";

const ITEMS: [MenuAction, string, string][] = [
  ["mulai", "▶", "Mulai Game"], ["lanjut", "🎮", "Lanjutkan"], ["wilayah", "📍", "Pilih Wilayah"], ["materi", "📖", "Materi IPAS"],
  ["ensiklopedia", "📚", "Ensiklopedia"], ["prestasi", "🏆", "Prestasi"], ["pengaturan", "⚙️", "Pengaturan"], ["keluar", "⏻", "Keluar"],
];

interface Props {
  save: SaveData;
  onAction: (a: MenuAction) => void;
  onRegion: (r: RegionId) => void;
  onMute: () => void;
  canContinue: boolean;
}

export function MainMenu({ save, onAction, onRegion, onMute, canContinue }: Props) {
  const go = (a: MenuAction) => { audio.unlock(); audio.play("klik"); onAction(a); };
  const xpIn = save.xp % XP_PER_LEVEL;
  return (
    <div className="menu" style={{ backgroundImage: `url(${keyart})` }}>
      <div className="menu-top">
        <button className="profile-card" onClick={() => go("profil")}>
          <Avatar gender={save.character} size={54} />
          <span className="text-left">
            <span className="block text-xs font-bold sm:text-sm">{rankOf(save.xp)}</span>
            <span className="block text-sm font-black text-yellow-300">Level {levelOf(save.xp)}</span>
            <span className="xpbar"><i style={{ width: `${(xpIn / XP_PER_LEVEL) * 100}%` }} /><em>{xpIn} / {XP_PER_LEVEL} XP</em></span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <div className="coin-pill">🪙 <b>{save.coins}</b></div>
          <button className="round-btn" aria-label="Suara" onClick={() => { audio.unlock(); onMute(); }}>{save.settings.muted ? "🔇" : "🔊"}</button>
          <button className="round-btn" aria-label="Layar penuh" onClick={toggleFullscreen}>⛶</button>
        </div>
      </div>

      <div className="menu-center">
        <Logo />
        <div className="subtitle">Game Pembelajaran IPAS Kelas 6</div>
        <nav className="menu-list">
          {ITEMS.map(([id, icon, label]) => (
            <button key={id} className={`menu-btn ${id === "mulai" ? "primary" : ""}`} onClick={() => go(id)} disabled={id === "lanjut" && !canContinue}>
              <span className="ic">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="menu-links">
          <button onClick={() => go("tentang")}>Tentang Game</button>•<button onClick={() => go("kredit")}>Credit</button>
        </div>
      </div>

      <div className="region-strip">
        <div className="strip-title">Pilih Wilayah Misi</div>
        <div className="strip-cards">
          {REGIONS.map((r) => {
            const open = regionUnlocked(save, r.id);
            const done = regionDone(save, r.id);
            return (
              <button key={r.id} className={`rcard ${open && !done ? "active" : ""} ${open ? "" : "locked"}`} onClick={() => { audio.unlock(); audio.play(open ? "klik" : "salah"); onRegion(r.id); }}>
                <img src={r.image} alt={r.name} />
                <span className="badge-ic">{done ? "✅" : open ? "▶" : "🔒"}</span>
                <span className="name">{r.short}</span>
              </button>
            );
          })}
        </div>
      </div>
      <Credit className="menu-credit" />
    </div>
  );
}
