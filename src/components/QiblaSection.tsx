import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Compass, LocateFixed, MapPin, Navigation, RotateCcw } from "lucide-react";
import { angularDifference, distanceToMakkahKm, isValidCoordinates, qiblaBearing } from "../lib/qibla";
import SectionHeading from "./SectionHeading";

interface Coordinates { latitude: number; longitude: number }

type PermissionableOrientationConstructor = {
  requestPermission?: () => Promise<string>;
};

function cardinalDirection(bearing: number): string {
  const directions = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي", "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
  return directions[Math.round(bearing / 45) % directions.length];
}

export default function QiblaSection() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [latitudeInput, setLatitudeInput] = useState("");
  const [longitudeInput, setLongitudeInput] = useState("");
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [sensorAvailable, setSensorAvailable] = useState(true);

  useEffect(() => {
    const constructor = (window as unknown as { DeviceOrientationEvent?: PermissionableOrientationConstructor }).DeviceOrientationEvent;
    setSensorAvailable(Boolean(constructor));
    setPermissionNeeded(typeof constructor?.requestPermission === "function");
  }, []);

  useEffect(() => {
    if (!coordinates) return;
    const onOrientation = (event: Event) => {
      const value = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof value.webkitCompassHeading === "number" && Number.isFinite(value.webkitCompassHeading)) {
        setHeading(value.webkitCompassHeading);
      } else if (value.absolute && value.alpha !== null) {
        setHeading((360 - value.alpha) % 360);
      }
    };
    window.addEventListener("deviceorientation", onOrientation, true);
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    return () => {
      window.removeEventListener("deviceorientation", onOrientation, true);
      window.removeEventListener("deviceorientationabsolute", onOrientation, true);
    };
  }, [coordinates]);

  const bearing = useMemo(() => coordinates ? qiblaBearing(coordinates.latitude, coordinates.longitude) : null, [coordinates]);
  const distance = useMemo(() => coordinates ? distanceToMakkahKm(coordinates.latitude, coordinates.longitude) : null, [coordinates]);
  const aligned = bearing !== null && heading !== null && angularDifference(bearing, heading) < 6;

  const locate = () => {
    if (!navigator.geolocation) {
      setStatus("متصفحك لا يدعم تحديد الموقع. أدخل الإحداثيات يدويًا.");
      return;
    }
    setLoading(true);
    setStatus("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ latitude: coords.latitude, longitude: coords.longitude });
        setLatitudeInput(coords.latitude.toFixed(5));
        setLongitudeInput(coords.longitude.toFixed(5));
        setHeading(null);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setStatus(error.code === error.PERMISSION_DENIED
          ? "لم يُسمح بالوصول للموقع. يمكنك إدخال الإحداثيات يدويًا."
          : "تعذّر تحديد موقعك. تأكد من تفعيل الموقع ثم أعد المحاولة.");
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 5 * 60 * 1000 },
    );
  };

  const applyManualCoordinates = () => {
    const latitude = Number(latitudeInput.trim());
    const longitude = Number(longitudeInput.trim());
    if (!latitudeInput.trim() || !longitudeInput.trim() || !isValidCoordinates(latitude, longitude)) {
      setStatus("أدخل خط عرض بين ‎−90 و90، وخط طول بين ‎−180 و180.");
      return;
    }
    setCoordinates({ latitude, longitude });
    setHeading(null);
    setStatus("");
  };

  const enableCompass = async () => {
    const constructor = (window as unknown as { DeviceOrientationEvent?: PermissionableOrientationConstructor }).DeviceOrientationEvent;
    if (typeof constructor?.requestPermission !== "function") {
      setPermissionNeeded(false);
      return;
    }
    try {
      const result = await constructor.requestPermission();
      setPermissionNeeded(result !== "granted");
      if (result !== "granted") setStatus("لم يُمنح إذن البوصلة. سيبقى اتجاه القبلة ظاهرًا بالدرجات.");
      else setStatus("");
    } catch {
      setStatus("تعذّر تفعيل حساس الاتجاه. يمكنك متابعة استخدام زاوية القبلة.");
    }
  };

  return (
    <section id="qibla" className="section-shell content-section qibla-section">
      <SectionHeading eyebrow="وجهتك إلى الكعبة" title="القبلة، أينما كنت" description="احسب اتجاه القبلة من موقعك مباشرة. يمنحك الهاتف بوصلة حية، ويمكنك دائمًا إدخال الإحداثيات يدويًا." icon={<Compass size={15} />} />

      <div className="qibla-panel">
        <div className="qibla-visual">
          <div className={`compass-face ${aligned ? "compass-aligned" : ""}`}>
            <div className="compass-orbit orbit-outer" /><div className="compass-orbit orbit-inner" />
            <div className="compass-rose" style={{ transform: `rotate(${heading === null ? 0 : -heading}deg)` }}>
              {Array.from({ length: 72 }, (_, index) => <span key={index} className={`compass-tick ${index % 9 === 0 ? "tick-major" : index % 3 === 0 ? "tick-medium" : ""}`} style={{ transform: `rotate(${index * 5}deg)` }} />)}
              <span className="compass-north">شمال</span><span className="compass-east">شرق</span><span className="compass-south">جنوب</span><span className="compass-west">غرب</span>
              {bearing !== null && <div className="qibla-pointer" style={{ transform: `rotate(${bearing}deg)` }}><span className="pointer-head" /><span className="pointer-tail" /><span className="pointer-kaaba">✦</span></div>}
            </div>
            <div className="compass-hub"><span /></div>
            <div className="compass-glint" />
          </div>
          <div className="qibla-readout">
            {bearing === null ? <><span className="readout-label">اتجاه القبلة</span><strong>حدّد موقعك أولًا</strong></> : aligned ? <><span className="readout-label">أحسنت</span><strong className="aligned-copy">أنت باتجاه القبلة</strong></> : <><span className="readout-label">من الشمال</span><strong>{bearing.toFixed(1)}° <small>{cardinalDirection(bearing)}</small></strong></>}
          </div>
          {heading !== null && <span className="device-heading"><Navigation size={13} /> اتجاه جهازك {Math.round(heading)}°</span>}
          {bearing !== null && distance !== null && <span className="distance-label"><MapPin size={13} /> تبعد عن مكة نحو {Math.round(distance).toLocaleString("ar-EG")} كم</span>}
        </div>

        <div className="qibla-controls">
          <span className="section-eyebrow"><span className="eyebrow-line" />ابدأ من هنا</span>
          <h3>تحديد موقعك</h3>
          <p>نستخدم إحداثياتك لحساب الاتجاه على جهازك فقط، ولا نحفظها في حساب أو خادم.</p>
          <button className="button button-primary location-button" type="button" disabled={loading} onClick={locate}>
            <LocateFixed size={18} /> {loading ? "جارٍ تحديد الموقع…" : coordinates ? "تحديث موقعي" : "استخدم موقعي الحالي"}
          </button>
          {permissionNeeded && coordinates && (
            <button className="compass-permission-button" type="button" onClick={enableCompass}>تفعيل البوصلة الحية على iPhone</button>
          )}
          {coordinates && !sensorAvailable && <p className="sensor-note">يحسب هذا المتصفح الاتجاه بالدرجات، لكنه لا يدعم البوصلة الحية.</p>}
          {status && <p className="inline-error" role="status"><AlertCircle size={15} />{status}</p>}

          <div className="coordinate-divider"><span />أو أدخل الإحداثيات يدويًا<span /></div>
          <div className="coordinates-form">
            <label><span>خط العرض</span><input inputMode="decimal" autoComplete="off" value={latitudeInput} onChange={(event) => setLatitudeInput(event.target.value)} placeholder="مثال: 24.7136" /></label>
            <label><span>خط الطول</span><input inputMode="decimal" autoComplete="off" value={longitudeInput} onChange={(event) => setLongitudeInput(event.target.value)} placeholder="مثال: 46.6753" /></label>
            <button className="button button-secondary coordinate-submit" type="button" onClick={applyManualCoordinates}><Compass size={16} /> احسب الاتجاه</button>
          </div>
          {coordinates && <button className="clear-location" type="button" onClick={() => { setCoordinates(null); setHeading(null); setStatus(""); }}><RotateCcw size={13} /> مسح الموقع من هذه الصفحة</button>}
        </div>
      </div>
    </section>
  );
}
