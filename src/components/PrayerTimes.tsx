import { useEffect, useMemo, useState } from "react";
import { ArrowUpLeft, Clock3, LocateFixed, MapPin, Sunrise } from "lucide-react";
import { localDateKey } from "../lib/dates";

interface PrayerTimesProps { now: Date }
interface Coordinates { latitude: number; longitude: number }
interface TimingsResponse {
  code: number;
  data?: { timings?: Record<string, string>; meta?: { timezone?: string } };
}

const PRAYERS = [
  { key: "Fajr", name: "الفجر", sub: "بداية النور", Icon: Sunrise },
  { key: "Dhuhr", name: "الظهر", sub: "وسط النهار", Icon: Clock3 },
  { key: "Asr", name: "العصر", sub: "سكينة المساء", Icon: Clock3 },
  { key: "Maghrib", name: "المغرب", sub: "موعد الإفطار", Icon: Sunrise },
  { key: "Isha", name: "العشاء", sub: "ختام اليوم", Icon: Clock3 },
] as const;

function apiDate(dateKey: string): string {
  const [year, month, day] = dateKey.split("-");
  return `${day}-${month}-${year}`;
}

function minuteOfDay(value: string | undefined): number | null {
  const match = value?.match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function displayTime(value: string | undefined): string {
  const match = value?.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "—";
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat("ar", { hour: "numeric", minute: "2-digit" }).format(date);
}

export default function PrayerTimes({ now }: PrayerTimesProps) {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [timezone, setTimezone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dateKey = localDateKey(now);

  useEffect(() => {
    if (!coordinates) return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          latitude: String(coordinates.latitude),
          longitude: String(coordinates.longitude),
          method: "4",
        });
        const response = await fetch(`https://api.aladhan.com/v1/timings/${apiDate(dateKey)}?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("تعذّر الوصول إلى خدمة المواقيت.");
        const payload = await response.json() as TimingsResponse;
        if (payload.code !== 200 || !payload.data?.timings) throw new Error("لم تصل مواقيت الصلاة بشكل صحيح.");
        setTimings(payload.data.timings);
        setTimezone(payload.data.meta?.timezone ?? "");
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تحميل المواقيت.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [coordinates, dateKey]);

  const nextPrayer = useMemo(() => {
    if (!timings) return null;
    const currentMinute = now.getHours() * 60 + now.getMinutes();
    const upcoming = PRAYERS.find((prayer) => {
      const minute = minuteOfDay(timings[prayer.key]);
      return minute !== null && minute > currentMinute;
    });
    return upcoming ? { key: upcoming.key, tomorrow: false } : { key: "Fajr", tomorrow: true };
  }, [now, timings]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError("متصفحك لا يوفّر تحديد الموقع. يمكنك استخدام بوصلة القبلة بإدخال الإحداثيات يدويًا.");
      return;
    }
    setError("");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ latitude: coords.latitude, longitude: coords.longitude });
      },
      (reason) => {
        setLoading(false);
        setError(reason.code === reason.PERMISSION_DENIED
          ? "لم يُسمح بالوصول إلى الموقع. يمكنك المحاولة مرة أخرى من إعدادات المتصفح."
          : "تعذّر تحديد موقعك. تأكد من تفعيل الموقع ثم أعد المحاولة.");
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 10 * 60 * 1000 },
    );
  };

  return (
    <section id="prayers" className="section-shell prayer-section">
      <div className="prayer-panel">
        <div className="prayer-intro">
          <div className="section-eyebrow"><span className="eyebrow-line" /><span>إيقاع يومك</span></div>
          <h2>مواقيت الصلاة</h2>
          <p>رتّب يومك حول الصلاة، لا العكس.</p>
          {timezone && <span className="location-label"><MapPin size={13} /> {timezone}</span>}
        </div>

        <div className="prayer-content">
          {!timings ? (
            <div className="prayer-empty">
              <span className="prayer-empty-icon"><LocateFixed size={23} /></span>
              <div>
                <strong>{loading ? "جارٍ تحديد الموقع…" : "اعرض مواقيت مدينتك"}</strong>
                <p>{error || "بعد إذنك، نرسل الإحداثيات إلى خدمة AlAdhan لحساب مواقيت الصلاة."}</p>
              </div>
              <button className="button button-primary button-small" type="button" onClick={requestLocation} disabled={loading}>
                {loading ? "لحظة…" : "تحديد موقعي"}<ArrowUpLeft size={15} />
              </button>
            </div>
          ) : (
            <>
              <div className="prayer-times-grid">
                {PRAYERS.map(({ key, name, sub, Icon }) => {
                  const isNext = key === nextPrayer?.key;
                  return (
                    <div className={`prayer-time ${isNext ? "prayer-time-next" : ""}`} key={key}>
                      <span className="prayer-time-icon"><Icon size={17} strokeWidth={1.8} /></span>
                      <span className="prayer-time-name">{name}{isNext && <i>{nextPrayer?.tomorrow ? "فجر الغد" : "القادمة"}</i>}</span>
                      <strong>{displayTime(timings[key])}</strong>
                      <small>{sub}</small>
                    </div>
                  );
                })}
              </div>
              <div className="prayer-footnote">
                <span><MapPin size={13} /> محسوبة لموقعك · أم القرى</span>
                <button type="button" onClick={requestLocation} disabled={loading}>{loading ? "تحديث…" : "تحديث الموقع"}</button>
              </div>
              {error && <p className="inline-error" role="status">{error}</p>}
            </>
          )}
        </div>
      </div>
      <p className="privacy-note">مواقيت الصلاة من خدمة AlAdhan باستخدام الإحداثيات بعد موافقتك فقط؛ لا نحفظها في حساب.</p>
    </section>
  );
}
