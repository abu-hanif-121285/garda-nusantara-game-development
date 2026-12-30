import type { Settings } from "../systems/SaveManager";

export function SettingsForm({ settings, onChange, compact }: { settings: Settings; onChange: (s: Settings) => void; compact?: boolean }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  const slider = (label: string, k: "music" | "sfx" | "sensitivity", min: number, max: number) => (
    <label className="flex items-center gap-3">
      <span className="w-32 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={0.1} value={settings[k]} onChange={(e) => set(k, Number(e.target.value))} className="w-full accent-orange-500" />
    </label>
  );
  const check = (label: string, k: "muted" | "fps" | "teacher") => (
    <label className="flex items-center gap-3">
      <input type="checkbox" checked={settings[k]} onChange={(e) => set(k, e.target.checked)} className="h-5 w-5 accent-orange-500" />
      <span>{label}</span>
    </label>
  );
  return (
    <div className="space-y-3 text-sm font-bold text-[#0d2a57]">
      <div>
        <div className="mb-1">Kualitas grafis</div>
        <div className="grid grid-cols-3 gap-2">
          {(["low", "medium", "high"] as const).map((q) => (
            <button key={q} className={`opt justify-center ${settings.quality === q ? "sel" : ""}`} onClick={() => set("quality", q)}>
              {q === "low" ? "Low" : q === "medium" ? "Medium" : "High"}
            </button>
          ))}
        </div>
      </div>
      {slider("🎵 Musik", "music", 0, 1)}
      {slider("🔊 Efek suara", "sfx", 0, 1)}
      {slider("🎥 Kepekaan kamera", "sensitivity", 0.4, 2)}
      {check("Bisukan semua suara", "muted")}
      {check("Tampilkan FPS", "fps")}
      {!compact && check("Mode Guru: buka semua wilayah & misi", "teacher")}
    </div>
  );
}
