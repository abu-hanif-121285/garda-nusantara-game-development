import { useMemo, useState } from "react";
import { audio } from "../systems/AudioManager";

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
/** acak tetapi tidak pernah sama dengan urutan benar */
function scramble(a: string[]) {
  let r = shuffle(a);
  if (a.length > 1 && r.every((v, i) => v === a[i])) r = [...r.slice(1), r[0]];
  return r;
}

/** Susun urutan dengan mengetuk item satu per satu. */
export function OrderPicker({ items, locked, onSubmit }: { items: string[]; locked: boolean; onSubmit: (ok: boolean) => void }) {
  const pool = useMemo(() => scramble(items), [items]);
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div className="space-y-2">
      <p className="hint">Ketuk sesuai urutan yang benar (1 → {items.length}).</p>
      {pool.map((it) => {
        const n = picked.indexOf(it);
        return (
          <button key={it} disabled={locked} className={`opt ${n >= 0 ? "sel" : ""}`} onClick={() => { audio.play("klik"); setPicked(n >= 0 ? picked.filter((x) => x !== it) : [...picked, it]); }}>
            <span className="num">{n >= 0 ? n + 1 : "•"}</span>{it}
          </button>
        );
      })}
      {!locked && (
        <button className="btn btn-orange w-full" disabled={picked.length < items.length} onClick={() => onSubmit(picked.every((v, i) => v === items[i]))}>
          Periksa Urutan
        </button>
      )}
    </div>
  );
}

/** Jodohkan: ketuk pernyataan kiri lalu pasangannya di kanan. */
export function MatchPicker({ pairs, locked, onSubmit }: { pairs: [string, string][]; locked: boolean; onSubmit: (ok: boolean) => void }) {
  const right = useMemo(() => scramble(pairs.map((p) => p[1])), [pairs]);
  const [sel, setSel] = useState<string | null>(null);
  const [map, setMap] = useState<Record<string, string>>({});
  const nOf = (l: string) => pairs.findIndex((p) => p[0] === l) + 1;
  return (
    <div className="space-y-2">
      <p className="hint">Ketuk istilah di kiri, lalu pasangannya di kanan.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {pairs.map(([l]) => (
            <button key={l} disabled={locked} className={`opt ${sel === l ? "sel" : map[l] ? "done" : ""}`} onClick={() => { audio.play("klik"); setSel(l); }}>
              <span className="num">{nOf(l)}</span>{l}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((r) => {
            const owner = Object.keys(map).find((l) => map[l] === r);
            return (
              <button key={r} disabled={locked || (!sel && !owner)} className={`opt ${owner ? "done" : ""}`} onClick={() => {
                audio.play("klik");
                const next = { ...map };
                if (owner) delete next[owner];
                if (sel) next[sel] = r;
                setMap(next);
                setSel(null);
              }}>
                <span className="num">{owner ? nOf(owner) : "?"}</span>{r}
              </button>
            );
          })}
        </div>
      </div>
      {!locked && (
        <button className="btn btn-orange w-full" disabled={Object.keys(map).length < pairs.length} onClick={() => onSubmit(pairs.every(([l, r]) => map[l] === r))}>
          Periksa Pasangan
        </button>
      )}
    </div>
  );
}
