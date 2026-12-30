import type { ReactNode } from "react";
import { audio } from "../systems/AudioManager";

export function Credit({ className = "" }: { className?: string }) {
  return (
    <div className={`credit ${className}`}>
      <span className="opacity-80">CREATED BY</span> <b>WIYANTO ABU HANIF</b>
    </div>
  );
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <div className={`logo ${small ? "logo-sm" : ""}`}>
      <svg className="logo-badge" viewBox="0 0 160 70" aria-hidden>
        <path d="M22 4H138L150 30L80 68L10 30Z" fill="#12366e" stroke="#f9a826" strokeWidth="4" />
        <path d="M34 36L62 12L76 26L92 8L126 36Z" fill="#e8f2ff" />
        <path d="M62 12L70 20L62 22L56 17ZM92 8L102 17L93 20L85 16Z" fill="#7fb0e8" />
      </svg>
      <h1 className="logo-title"><span>GARDA</span><span>NUSANTARA</span></h1>
      <div className="logo-ribbon">DISASTER RESCUE MISSION</div>
    </div>
  );
}

export function Btn({ children, onClick, variant = "navy", className = "", disabled }: { children: ReactNode; onClick: () => void; variant?: "navy" | "orange" | "light"; className?: string; disabled?: boolean }) {
  return (
    <button disabled={disabled} className={`btn btn-${variant} ${className}`} onClick={() => { audio.unlock(); audio.play("klik"); onClick(); }}>
      {children}
    </button>
  );
}

export function Page({ title, onBack, children, bg, right }: { title: string; onBack: () => void; children: ReactNode; bg?: string; right?: ReactNode }) {
  return (
    <div className="page" style={bg ? { backgroundImage: `linear-gradient(rgba(8,30,70,.78),rgba(8,30,70,.93)),url(${bg})` } : undefined}>
      <header className="page-head">
        <Btn onClick={onBack} className="!min-h-10 !px-4 !py-1">◀ Kembali</Btn>
        <h2 className="title-font flex-1 text-xl text-white sm:text-3xl">{title}</h2>
        {right}
      </header>
      <main className="page-body">{children}</main>
      <Credit className="shrink-0 py-1.5" />
    </div>
  );
}
