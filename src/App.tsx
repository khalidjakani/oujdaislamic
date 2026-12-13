import { ArrowUpLeft, Heart, MoonStar, Sparkles } from "lucide-react";
import AdhkarSection from "./components/AdhkarSection";
import FeatureStrip from "./components/FeatureStrip";
import Header from "./components/Header";
import Hero from "./components/Hero";
import PrayerTimes from "./components/PrayerTimes";
import QiblaSection from "./components/QiblaSection";
import QuranSection from "./components/QuranSection";
import TasbihSection from "./components/TasbihSection";
import { localDateKey } from "./lib/dates";
import { useToday } from "./hooks/useToday";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top shell">
        <a className="brand footer-brand" href="#home"><span className="brand-mark"><MoonStar size={20} /></span><span className="brand-copy"><strong>سَكينة</strong><small>قلبك يستحق لحظة هدوء</small></span></a>
        <p>صُمّم ليكون الذِّكر أقرب، والقرآن رفيقًا لكل يوم.</p>
        <a className="back-to-top" href="#home">إلى الأعلى <ArrowUpLeft size={15} /></a>
      </div>
      <div className="footer-bottom shell"><span>© {new Date().getFullYear()} سكينة</span><span><Sparkles size={13} /> واجهة عربية، بروحٍ إسلامية</span><span>القرآن والأذكار من مصادرها، ونسأل الله القبول.</span></div>
    </footer>
  );
}

function ClosingBanner() {
  return (
    <section className="closing-shell shell">
      <div className="closing-banner">
        <span className="closing-orbit" /><span className="closing-symbol"><Heart size={21} /></span>
        <div><span className="section-eyebrow">ابدأ من حيث أنت</span><h2>اجعل لروحك موعدًا كل يوم.</h2><p>ولو بآيةٍ واحدة، أو تسبيحةٍ صادقة.</p></div>
        <a className="button button-primary" href="#quran">ابدأ الآن <ArrowUpLeft size={16} /></a>
        <span className="closing-spark">✦</span>
      </div>
    </section>
  );
}

export default function App() {
  const now = useToday();
  const dateKey = localDateKey(now);

  return (
    <>
      <a className="skip-link" href="#main-content">انتقل إلى المحتوى</a>
      <Header />
      <main id="main-content">
        <Hero now={now} />
        <FeatureStrip />
        <PrayerTimes now={now} />
        <QuranSection />
        <AdhkarSection dateKey={dateKey} />
        <QiblaSection />
        <TasbihSection />
        <ClosingBanner />
      </main>
      <Footer />
    </>
  );
}
