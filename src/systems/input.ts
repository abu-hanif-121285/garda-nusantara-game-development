/** State input & pemain bersama (dibaca setiap frame tanpa re-render React). */
export const input = {
  keys: new Set<string>(),
  joyX: 0,
  joyY: 0,
  runToggle: false,
  jumpQueued: false,
  interactQueued: false,
  yaw: 0,
  pitch: 0.32,
  dist: 7.5,
  /** pindahkan pemain (dipakai tombol "kembali ke posko") */
  warp: null as null | [number, number],
};

export const playerState = { x: 0, y: 0, z: 0, heading: Math.PI, anim: "idle" as string };

export function resetInput() {
  input.keys.clear();
  input.joyX = input.joyY = 0;
  input.jumpQueued = input.interactQueued = false;
  input.runToggle = false;
}

export const isTouchDevice = () =>
  typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad/i.test(navigator.userAgent)));
