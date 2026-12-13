import { useEffect, useState } from "react";
import { Check, RotateCcw, Vibrate } from "lucide-react";
import { toArabicNumber } from "../data/quran";
import SectionHeading from "./SectionHeading";

interface TasbihState { count: number; total: number; target: number; phrase: string }
const PHRASES = ["سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "اللَّهُ أَكْبَرُ", "أَسْتَغْفِرُ اللَّهَ"];
const STORAGE_KEY = "sakinah:tasbih:v1";

function readTasbih(): TasbihState {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!value || typeof value !== "object") return { count: 0, total: 0, target: 33, phrase: PHRASES[0] };
    const data = value as Partial<TasbihState>;
    const count = Number.isFinite(data.count) && Number(data.count) >= 0 ? Number(data.count) : 0;
    const total = Number.isFinite(data.total) && Number(data.total) >= 0 ? Number(data.total) : 0;
    const target = [0, 33, 99, 100].includes(Number(data.target)) ? Number(data.target) : 33;
    const phrase = typeof data.phrase === "string" && PHRASES.includes(data.phrase) ? data.phrase : PHRASES[0];
    return { count: target ? Math.min(count, target) : count, total, target, phrase };
  } catch { return { count: 0, total: 0, target: 33, phrase: PHRASES[0] }; }
}

export default function TasbihSection() {
  const [state, setState] = useState<TasbihState>(readTasbih);
  const complete = state.target > 0 && state.count >= state.target;
  const progress = state.target > 0 ? Math.min(1, state.count / state.target) : 0;
  const radius = 88;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* التخزين اختياري */ }
  }, [state]);

  const tap = () => {
    if (complete) return;
    setState((current) => ({ ...current, count: current.count + 1, total: current.total + 1 }));
    try { navigator.vibrate?.(complete || (state.target > 0 && state.count + 1 === state.target) ? [35, 45, 35] : 12); } catch { /* غير مدعوم */ }
  };

  const reset = () => setState((current) => ({ ...current, count: 0 }));

  return (
    <section id="tasbih" className="section-shell content-section tasbih-section">
      <SectionHeading eyebrow="ذِكرٌ لا ينقطع" title="مسبحتك في جيبك" description="لحظة حضور، نقرة هادئة، وذكرٌ يطمئن قلبك. عدّاد بسيط يحفظ مجموعك على جهازك." icon={<Vibrate size={15} />} />

      <div className="tasbih-panel">
        <div className="tasbih-ritual">
          <span className="ritual-mark">✧</span>
          <p>«ألا بذكر الله تطمئن القلوب»</p>
          <small>سورة الرعد · ٢٨</small>
          <div className="tasbih-side-note"><span className="side-note-icon"><Vibrate size={17} /></span><span><strong>لمسة واحدة</strong><small>اهتزاز لطيف عند كل تسبيحة</small></span></div>
        </div>

        <div className="tasbih-counter-area">
          <div className="phrase-pills" role="group" aria-label="اختر الذكر">
            {PHRASES.map((phrase) => <button className={state.phrase === phrase ? "phrase-selected" : ""} type="button" key={phrase} onClick={() => setState((current) => ({ ...current, phrase, count: 0 }))}>{phrase}</button>)}
          </div>
          <button className={`tasbih-counter ${complete ? "counter-complete" : ""}`} type="button" onClick={tap} disabled={complete} aria-label="اضغط للتسبيح">
            <svg className="counter-ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle className="ring-track" cx="100" cy="100" r={radius} />
              <circle className="ring-progress" cx="100" cy="100" r={radius} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} />
            </svg>
            <span className="counter-center">
              {complete ? <Check size={32} /> : <strong>{toArabicNumber(state.count)}</strong>}
              <small>{complete ? "تقبّل الله" : state.target ? `من ${toArabicNumber(state.target)}` : "اضغط للتسبيح"}</small>
            </span>
          </button>
          <p className="tasbih-current-phrase" lang="ar">{state.phrase}</p>
          <div className="tasbih-controls">
            <div className="target-select" role="group" aria-label="اختيار هدف العدّ">
              {[33, 99, 100, 0].map((target) => <button className={state.target === target ? "target-active" : ""} type="button" key={target} onClick={() => setState((current) => ({ ...current, target, count: 0 }))}>{target === 0 ? "بلا هدف" : toArabicNumber(target)}</button>)}
            </div>
            <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> تصفير الجولة</button>
          </div>
          <div className="tasbih-total"><span>مجموع تسبيحاتك</span><strong>{toArabicNumber(state.total)}</strong></div>
        </div>
      </div>
    </section>
  );
}
