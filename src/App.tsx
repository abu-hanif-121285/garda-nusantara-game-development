import { useCallback, useEffect, useState } from "react";
import keyart from "./assets/keyart.jpg";
import { CharacterSelect } from "./components/screens/CharacterSelect";
import { About, Achievements, ExitScreen, Profile, ResultScreen, SettingsScreen, type ResultData } from "./components/screens/Info";
import { MainMenu, type MenuAction } from "./components/screens/MainMenu";
import { Briefing, MissionSelect, RegionSelect } from "./components/screens/Missions";
import { Btn, Credit, Logo } from "./components/ui";
import { finalMission, getMission } from "./data/missions";
import { Encyclopedia } from "./education/Encyclopedia";
import { Materi } from "./education/Materi";
import { GameScreen } from "./gameplay/GameScreen";
import { completeMission, nextMission } from "./progression/ProgressManager";
import { audio } from "./systems/AudioManager";
import { isTouchDevice } from "./systems/input";
import { clearSave, defaultSave, loadSave, writeSave, type Checkpoint, type SaveData, type Settings } from "./systems/SaveManager";
import type { Mission, RegionId } from "./types";
import { requestLandscape } from "./utils/screen";

type Screen =
  | { name: "splash" | "menu" | "regions" | "materi" | "ensiklopedia" | "prestasi" | "pengaturan" | "profil" | "tentang" | "kredit" | "keluar" }
  | { name: "characters"; then: "regions" | "profil" }
  | { name: "missions"; region: RegionId }
  | { name: "briefing"; mission: Mission }
  | { name: "game"; mission: Mission; run: number }
  | { name: "result"; data: ResultData };

export default function App() {
  const [save, setSave] = useState<SaveData>(loadSave);
  const [screen, setScreen] = useState<Screen>({ name: "splash" });

  useEffect(() => writeSave(save), [save]);
  useEffect(() => audio.configure(save.settings.music, save.settings.sfx, save.settings.muted), [save.settings]);
  useEffect(() => {
    // AudioContext hanya boleh aktif setelah interaksi pengguna
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);

  const menu = useCallback(() => setScreen({ name: "menu" }), []);
  const onSettings = useCallback((settings: Settings) => setSave((s) => ({ ...s, settings })), []);
  const onCheckpoint = useCallback((checkpoint: Checkpoint) => setSave((s) => ({ ...s, checkpoint })), []);

  const play = (mission: Mission) => {
    if (isTouchDevice()) void requestLandscape();
    setScreen({ name: "game", mission, run: Date.now() });
  };

  const resume = () => {
    const m = save.checkpoint && getMission(save.checkpoint.missionId);
    if (m) return play(m);
    const n = nextMission(save);
    setScreen(n ? { name: "briefing", mission: n } : { name: "regions" });
  };

  const action = (a: MenuAction) => {
    if (a === "mulai") setScreen({ name: "characters", then: "regions" });
    else if (a === "lanjut") resume();
    else if (a === "wilayah") setScreen({ name: "regions" });
    else setScreen({ name: a });
  };

  switch (screen.name) {
    case "splash":
      return (
        <div className="page items-center justify-center gap-5 p-4 text-center" style={{ backgroundImage: `linear-gradient(rgba(8,30,70,.25),rgba(8,30,70,.75)),url(${keyart})` }}>
          <Logo />
          <p className="subtitle">Game Pembelajaran IPAS Kelas 6</p>
          <Btn variant="orange" className="pulse px-10 text-xl" onClick={menu}>▶ Ketuk untuk Mulai</Btn>
          <Credit />
        </div>
      );
    case "menu":
      return (
        <MainMenu save={save} onAction={action} canContinue={!!save.checkpoint || Object.keys(save.missions).length > 0}
          onRegion={(region) => setScreen({ name: "missions", region })} onMute={() => onSettings({ ...save.settings, muted: !save.settings.muted })} />
      );
    case "characters":
      return <CharacterSelect save={save} onChange={setSave} onBack={menu} onConfirm={() => setScreen({ name: screen.then })} />;
    case "regions":
      return <RegionSelect save={save} onBack={menu} onPick={(region) => setScreen(region === "final" ? { name: "briefing", mission: finalMission } : { name: "missions", region })} />;
    case "missions":
      return <MissionSelect save={save} region={screen.region} onBack={() => setScreen({ name: "regions" })} onPick={(mission) => setScreen({ name: "briefing", mission })} />;
    case "briefing":
      return (
        <Briefing mission={screen.mission} onBack={() => setScreen(screen.mission.region === "final" ? { name: "regions" } : { name: "missions", region: screen.mission.region })}
          onStart={() => { setSave((s) => ({ ...s, checkpoint: null })); play(screen.mission); }} />
      );
    case "game": {
      const m = screen.mission;
      return (
        <GameScreen key={screen.run} mission={m} save={save} checkpoint={save.checkpoint} onCheckpoint={onCheckpoint} onSettings={onSettings} onExit={menu}
          onRestart={() => { setSave((s) => ({ ...s, checkpoint: null })); setScreen({ name: "game", mission: m, run: Date.now() }); }}
          onFinish={(score, correct) => {
            const r = completeMission(save, m, score);
            setSave(r.next);
            audio.play("sukses");
            setScreen({ name: "result", data: { mission: m, score, correct, stars: r.stars, gainXp: r.gainXp, gainCoins: r.gainCoins, badges: r.newBadges, levelUp: r.levelUp } });
          }} />
      );
    }
    case "result": {
      const n = screen.data.mission.id === "final" ? null : nextMission(save);
      return <ResultScreen data={screen.data} save={save} onNext={n ? () => setScreen({ name: "briefing", mission: n }) : null} onRetry={() => setScreen({ name: "briefing", mission: screen.data.mission })} onMenu={menu} />;
    }
    case "materi":
      return <Materi onBack={menu} />;
    case "ensiklopedia":
      return <Encyclopedia onBack={menu} />;
    case "prestasi":
      return <Achievements save={save} onBack={menu} />;
    case "profil":
      return <Profile save={save} onBack={menu} onCharacter={() => setScreen({ name: "characters", then: "profil" })} />;
    case "pengaturan":
      return <SettingsScreen save={save} onChange={onSettings} onBack={menu} onReset={() => { clearSave(); setSave(defaultSave()); }} />;
    case "tentang":
      return <About onBack={menu} />;
    case "kredit":
      return <About credits onBack={menu} />;
    case "keluar":
      return <ExitScreen onBack={menu} />;
  }
}
