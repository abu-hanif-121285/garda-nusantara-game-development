import { useMemo, useState } from "react";
import { audio } from "../systems/AudioManager";
import type { Question } from "../types";
import { MatchPicker, OrderPicker, shuffle } from "./Widgets";

const TYPE_NAME = { pg: "Pilihan Ganda", bs: "Benar atau Salah", cocok: "Menjodohkan", urut: "Mengurutkan", situasi: "Soal Situasi" };

function correctText(q: Question) {
  if (q.type === "pg" || q.type === "situasi") return q.options[q.answer];
  if (q.type === "bs") return q.answer ? "BENAR" : "SALAH";
  if (q.type === "cocok") return q.pairs.map(([a, b]) => `${a} → ${b}`).join("; ");
  return q.type === "urut" ? q.items.join(" → ") : "";
}

function Body({ q, locked, answer }: { q: Question; locked: boolean; answer: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const options = useMemo(() => (q.type === "pg" || q.type === "situasi" ? shuffle(q.options.map((text, i) => ({ text, ok: i === q.answer }))) : q.type === "bs" ? [{ text: "Benar", ok: q.answer }, { text: "Salah", ok: !q.answer }] : []), [q]);
  if (q.type === "urut") return <OrderPicker items={q.items} locked={locked} onSubmit={answer} />;
  if (q.type === "cocok") return <MatchPicker pairs={q.pairs} locked={locked} onSubmit={answer} />;
  return (
    <div className="space-y-2">
      {options.map((o, i) => (
        <button key={o.text} disabled={locked} className={`opt ${locked && o.ok ? "right" : locked && picked === i ? "wrong" : ""}`} onClick={() => { setPicked(i); answer(o.ok); }}>
          <span className="num">{"ABCD"[i]}</span>{o.text}
        </button>
      ))}
    </div>
  );
}

export function QuizManager({ title, questions, onFinish }: { title: string; questions: Question[]; onFinish: (correct: number) => void }) {
  const [i, setI] = useState(0);
  const [result, setResult] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const q = questions[i];
  const answer = (ok: boolean) => {
    setResult(ok);
    if (ok) setCorrect((c) => c + 1);
    audio.play(ok ? "benar" : "salah");
    requestAnimationFrame(() => document.getElementById("pembahasan")?.scrollIntoView({ behavior: "smooth", block: "end" }));
  };
  return (
    <div className="overlay">
      <div className="panel max-w-2xl">
        <div className="panel-head">
          <span>Kuis IPAS · {title}</span>
          <span className="chip">{i + 1} / {questions.length}</span>
        </div>
        <div className="panel-body">
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-orange-500 transition-all" style={{ width: `${((i + (result !== null ? 1 : 0)) / questions.length) * 100}%` }} />
          </div>
          <span className="tag">{TYPE_NAME[q.type]}</span>
          <h3 className="my-2 text-lg font-extrabold text-[#0d2a57]">{q.q}</h3>
          <Body key={i} q={q} locked={result !== null} answer={answer} />
          {result !== null && (
            <div id="pembahasan" className={`feedback ${result ? "ok" : "no"}`}>
              <b>{result ? "✅ Tepat sekali!" : "💡 Belum tepat, mari pelajari."}</b>
              {!result && <p>Jawaban yang benar: <b>{correctText(q)}</b></p>}
              <p><b>Pembahasan:</b> {q.why}</p>
              <button className="btn btn-navy mt-3 w-full" onClick={() => {
                audio.play("klik");
                if (i + 1 < questions.length) { setI(i + 1); setResult(null); }
                else onFinish(correct);
              }}>
                {i + 1 < questions.length ? "Soal Berikutnya ▶" : "Lihat Refleksi ▶"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
