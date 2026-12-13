import { useEffect, useMemo, useState } from "react";
import { Check, MoonStar, RotateCcw, SunMedium } from "lucide-react";
import { ADHKAR, type DhikrCategory } from "../data/adhkar";
import { toArabicNumber } from "../data/quran";
import SectionHeading from "./SectionHeading";

interface AdhkarSectionProps { dateKey: string }
interface Progress { dateKey: string; counts: Record<string, number> }

function readDailyProgress(storageKey: string): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, value]) => typeof value === "number" && Number.isFinite(value) && value >= 0)) as Record<string, number>;
  } catch { return {}; }
}

function CategoryIcon({ id }: { id: string }) {
  if (id === "morning") return <SunMedium size={18} />;
  if (id === "evening" || id === "sleep") return <MoonStar size={18} />;
  return <MoonStar size={18} />;
}

export default function AdhkarSection({ dateKey }: AdhkarSectionProps) {
  const [activeCategory, setActiveCategory] = useState<DhikrCategory>(ADHKAR[0]);
  const storageKey = `sakinah:adhkar:${dateKey}`;
  const [progress, setProgress] = useState<Progress>(() => ({ dateKey, counts: readDailyProgress(storageKey) }));
  const counts = progress.dateKey === dateKey ? progress.counts : {};

  useEffect(() => {
    if (progress.dateKey !== dateKey) setProgress({ dateKey, counts: readDailyProgress(storageKey) });
  }, [dateKey, progress.dateKey, storageKey]);

  useEffect(() => {
    if (progress.dateKey !== dateKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(progress.counts)); } catch { /* التخزين اختياري */ }
  }, [dateKey, progress, storageKey]);

  const completed = activeCategory.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length;
  const total = activeCategory.items.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const overall = useMemo(() => ADHKAR.reduce((sum, category) => sum + category.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length, 0), [counts]);

  const increment = (id: string, repetitions: number) => {
    setProgress((current) => {
      const currentCounts = current.dateKey === dateKey ? current.counts : readDailyProgress(storageKey);
      const next = Math.min((currentCounts[id] ?? 0) + 1, repetitions);
      return { dateKey, counts: { ...currentCounts, [id]: next } };
    });
    try { navigator.vibrate?.(8); } catch { /* غير مدعوم */ }
  };

  const resetCategory = () => {
    setProgress((current) => {
      const nextCounts = { ...(current.dateKey === dateKey ? current.counts : {}) };
      activeCategory.items.forEach((item) => delete nextCounts[item.id]);
      return { dateKey, counts: nextCounts };
    });
  };

  return (
    <section id="adhkar" className="section-shell content-section adhkar-section">
      <SectionHeading eyebrow="طمأنينة القلب" title="أذكارك، في وقتها" description="وردٌ يومي بسيط، وعدّاد يحفظ تقدّمك لهذا اليوم فقط — ليبدأ كل صباح بقلبٍ جديد." icon={<MoonStar size={15} />} />

      <div className="adhkar-layout">
        <aside className="adhkar-sidebar">
          <div className="adhkar-sidebar-top"><span className="sidebar-symbol"><MoonStar size={19} /></span><span><strong>ورد اليوم</strong><small>{toArabicNumber(overall)} ذِكر مكتمل</small></span></div>
          <div className="sidebar-progress"><span style={{ width: `${Math.min(100, overall / ADHKAR.reduce((sum, category) => sum + category.items.length, 0) * 100)}%` }} /></div>
          <nav className="category-list" aria-label="فئات الأذكار">
            {ADHKAR.map((category) => {
              const done = category.items.filter((item) => (counts[item.id] ?? 0) >= item.repetitions).length;
              return (
                <button className={`category-button ${category.id === activeCategory.id ? "category-active" : ""}`} type="button" key={category.id} onClick={() => setActiveCategory(category)}>
                  <span className="category-icon"><CategoryIcon id={category.id} /></span>
                  <span className="category-copy"><strong>{category.title}</strong><small>{category.hint}</small></span>
                  <span className="category-count">{toArabicNumber(done)}/{toArabicNumber(category.items.length)}</span>
                </button>
              );
            })}
          </nav>
          <p className="adhkar-tip"><span>✦</span> قليلٌ دائم خيرٌ من كثيرٍ منقطع.</p>
        </aside>

        <div className="adhkar-main">
          <div className="adhkar-heading-row">
            <div><span className="section-eyebrow"><span className="eyebrow-line" />وردك الحالي</span><h3>{activeCategory.title}</h3></div>
            <div className="adhkar-progress-count"><strong>{toArabicNumber(completed)}<small> / {toArabicNumber(total)}</small></strong><button type="button" aria-label="إعادة عدّاد هذا القسم" onClick={resetCategory}><RotateCcw size={15} /></button></div>
          </div>
          <div className="adhkar-progress-track" aria-label={`اكتمل ${percent}% من هذا القسم`}><span style={{ width: `${percent}%` }} /></div>
          <div className="dhikr-list">
            {activeCategory.items.map((item, index) => {
              const count = Math.min(counts[item.id] ?? 0, item.repetitions);
              const isComplete = count >= item.repetitions;
              const itemProgress = Math.round((count / item.repetitions) * 100);
              return (
                <article className={`dhikr-card ${isComplete ? "dhikr-complete" : ""}`} key={item.id}>
                  <div className="dhikr-card-top"><span className="dhikr-index">{toArabicNumber(index + 1)}</span><span className="dhikr-source">{item.source}</span></div>
                  <p className="dhikr-text" lang="ar">{item.text}</p>
                  <div className="dhikr-card-bottom">
                    <span className="repeat-hint">التكرار <b>{toArabicNumber(item.repetitions)}</b> {item.repetitions === 1 ? "مرة" : "مرات"}</span>
                    <button className="dhikr-tap" type="button" disabled={isComplete} aria-label={isComplete ? "اكتمل الذكر" : `عدّ الذكر ${count + 1} من ${item.repetitions}`} onClick={() => increment(item.id, item.repetitions)}>
                      {isComplete ? <><Check size={15} /> أُنجز</> : <><span>{toArabicNumber(count)}<i> / {toArabicNumber(item.repetitions)}</i></span><b>تسبيح</b></>}
                    </button>
                  </div>
                  <div className="dhikr-item-progress"><span style={{ width: `${itemProgress}%` }} /></div>
                </article>
              );
            })}
          </div>
          <p className="content-disclaimer">نصوص الأذكار من كتب السنة المشهورة. يُستحسن مراجعة المصادر والتعلّم على يد أهل العلم.</p>
        </div>
      </div>
    </section>
  );
}
