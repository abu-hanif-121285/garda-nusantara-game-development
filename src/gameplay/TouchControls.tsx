import { useRef, useState } from "react";
import { input } from "../systems/input";

function Joystick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== id.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const max = r.width / 2 - 14;
    let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    setKnob({ x, y });
    input.joyX = x / max;
    input.joyY = -y / max;
  };
  const end = (e: React.PointerEvent) => {
    if (e.pointerId !== id.current) return;
    id.current = null;
    setKnob({ x: 0, y: 0 });
    input.joyX = input.joyY = 0;
  };
  return (
    <div className="joystick" data-testid="joystick"
      onPointerDown={(e) => { e.stopPropagation(); id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
      <div className="knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
}

export function TouchControls({ actionLabel }: { actionLabel: string | null }) {
  const [run, setRun] = useState(input.runToggle);
  const press = (fn: () => void) => (e: React.PointerEvent) => { e.stopPropagation(); e.preventDefault(); fn(); };
  return (
    <>
      <Joystick />
      <div className="touch-buttons">
        <button className={`tbtn tbtn-action ${actionLabel ? "ready" : ""}`} onPointerDown={press(() => { input.interactQueued = true; })}>✋<small>Aksi</small></button>
        <button className={`tbtn tbtn-run ${run ? "active" : ""}`} onPointerDown={press(() => { input.runToggle = !input.runToggle; setRun(input.runToggle); })}>🏃<small>{run ? "Lari ✓" : "Lari"}</small></button>
        <button className="tbtn tbtn-jump" onPointerDown={press(() => { input.jumpQueued = true; })}>⤴<small>Lompat</small></button>
      </div>
    </>
  );
}
