import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Bookmark, ChevronLeft, Headphones, Play, Search, X } from "lucide-react";
import { SURAHS, toArabicNumber, type Surah } from "../data/quran";
import { ayahAudioUrl, fetchSurah, type Ayah } from "../lib/quranApi";
import SectionHeading from "./SectionHeading";

interface QuranModalProps { surah: Surah; onClose: () => void }

function QuranModal({ surah, onClose }: QuranModalProps) {
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeAyah, setActiveAyah] = useState<number | null>(null);
  const [audioError, setAudioError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    setLoading(true);
    setError("");
    void fetchSurah(surah.number, controller.signal)
      .then(setAyahs)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError("تعذّر تحميل السورة الآن. تحقّق من اتصال الإنترنت ثم أعد المحاولة.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });

    return () => {
      controller.abort();
      document.body.style.overflow = previousOverflow;
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [surah.number, attempt]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const stopAudio = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setActiveAyah(null);
    setAudioError(false);
  };

  const playAyah = (index: number, list = ayahs) => {
    if (index >= list.length) {
      stopAudio();
      return;
    }
    if (index < 0) return;
    audioRef.current?.pause();
    setAudioError(false);
    const audio = new Audio(ayahAudioUrl(list[index].number));
    audioRef.current = audio;
    audio.onended = () => playAyah(index + 1, list);
    audio.onerror = () => { setActiveAyah(null); setAudioError(true); };
    setActiveAyah(index);
    void audio.play().catch(() => { setActiveAyah(null); setAudioError(true); });
  };

  return (
    <div className="reader-layer">
      <button className="reader-backdrop" type="button" aria-label="إغلاق نافذة القرآن" onClick={onClose} />
      <div className="reader-dialog" role="dialog" aria-modal="true" aria-labelledby="reader-title" tabIndex={-1} ref={dialogRef}>
        <div className="reader-header">
          <div className="reader-surah-number">{toArabicNumber(surah.number)}</div>
          <div className="reader-title-copy">
            <h3 id="reader-title">سورة {surah.name}</h3>
            <p>{surah.origin} · {toArabicNumber(surah.verses)} آية</p>
          </div>
          <div className="reader-controls">
            <button className="reader-play-all" type="button" disabled={!ayahs.length || loading} onClick={() => activeAyah === null ? playAyah(0) : stopAudio()}>
              <Play size={15} fill="currentColor" /> {activeAyah === null ? "استمع للسورة" : "إيقاف التلاوة"}
            </button>
            <button className="icon-button reader-close" type="button" aria-label="إغلاق" onClick={onClose}><X size={19} /></button>
          </div>
        </div>
        {audioError && <p className="reader-audio-error" role="status">تعذّر تشغيل الصوت. جرّب آية أخرى أو تحقّق من الاتصال.</p>}
        <div className="reader-scroll" aria-live="polite">
          {loading && <div className="reader-state"><span className="spinner" /><strong>جارٍ تحميل السورة…</strong></div>}
          {!loading && error && (
            <div className="reader-state reader-error">
              <p>{error}</p>
              <button type="button" className="button button-secondary" onClick={() => setAttempt((value) => value + 1)}>إعادة المحاولة</button>
            </div>
          )}
          {!loading && !error && (
            <div className="ayah-list">
              {ayahs.map((ayah, index) => (
                <article className={`ayah-row ${activeAyah === index ? "ayah-active" : ""}`} key={ayah.number}>
                  <p className="ayah-text" lang="ar">{ayah.text}<span className="ayah-end">۞ {toArabicNumber(ayah.numberInSurah)}</span></p>
                  <button className="ayah-play" type="button" aria-label={`استمع للآية ${ayah.numberInSurah}`} onClick={() => activeAyah === index ? stopAudio() : playAyah(index)}>
                    {activeAyah === index ? <span className="audio-bars" aria-hidden="true"><i /><i /><i /></span> : <Play size={13} fill="currentColor" />}
                  </button>
                </article>
              ))}
            </div>
          )}
          <p className="reader-footnote"><Headphones size={14} /> التلاوة بصوت مشاري العفاسي · نص القرآن من AlQuran Cloud</p>
        </div>
      </div>
    </div>
  );
}

export default function QuranSection() {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [lastRead, setLastRead] = useState<number | null>(() => {
    try {
      const value = Number(localStorage.getItem("sakinah:last-surah"));
      return Number.isInteger(value) && value >= 1 && value <= 114 ? value : null;
    } catch { return null; }
  });

  const filtered = useMemo(() => {
    const normalized = query.trim();
    if (!normalized) return SURAHS;
    return SURAHS.filter((surah) => surah.name.includes(normalized) || String(surah.number) === normalized || toArabicNumber(surah.number).includes(normalized));
  }, [query]);
  const visible = query || showAll ? filtered : filtered.slice(0, 12);

  const openSurah = (surah: Surah) => {
    setSelectedSurah(surah);
    setLastRead(surah.number);
    try { localStorage.setItem("sakinah:last-surah", String(surah.number)); } catch { /* التخزين اختياري */ }
  };

  return (
    <section id="quran" className="section-shell content-section">
      <SectionHeading eyebrow="نورٌ يتجدّد" title="موعدك مع القرآن" description="اقرأ بتأنٍّ، واستمع بقلبك. اختر سورة لتفتح المصحف وتبدأ التلاوة." icon={<BookOpen size={15} />} />

      <div className="quran-toolbar">
        <div className="quran-search-wrap"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم السورة أو رقمها" aria-label="ابحث عن سورة" /></div>
        {lastRead && !query && (
          <button className="last-read-button" type="button" onClick={() => openSurah(SURAHS[lastRead - 1])}>
            <Bookmark size={15} fill="currentColor" /> متابعة القراءة <span>سورة {SURAHS[lastRead - 1].name}</span>
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-search"><Search size={22} /><p>لم نعثر على سورة بهذا الاسم.</p></div>
      ) : (
        <div className="surah-grid">
          {visible.map((surah) => (
            <button className="surah-card" key={surah.number} type="button" onClick={() => openSurah(surah)}>
              <span className="surah-number">{toArabicNumber(surah.number)}</span>
              <span className="surah-info"><strong>سورة {surah.name}</strong><small>{surah.origin} <i /> {toArabicNumber(surah.verses)} آية</small></span>
              <ChevronLeft className="surah-arrow" size={17} />
            </button>
          ))}
        </div>
      )}

      {!query && filtered.length > 12 && (
        <button className="show-more-button" type="button" onClick={() => setShowAll((value) => !value)}>
          {showAll ? "عرض أقل" : "استعرض السور الـ ١١٤"} <ChevronLeft size={16} className={showAll ? "rotate-down" : ""} />
        </button>
      )}

      {selectedSurah && <QuranModal surah={selectedSurah} onClose={() => setSelectedSurah(null)} />}
    </section>
  );
}
