import { ArrowDownLeft, ArrowUpLeft, BookOpenText, CalendarDays, ChevronLeft, Sparkles } from "lucide-react";
import { formatGregorianDate, formatHijriDate } from "../lib/dates";

interface HeroProps { now: Date }

export default function Hero({ now }: HeroProps) {
  return (
    <section id="home" className="hero-section shell">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="pulse-dot" /> مساحة هادئة لقلبك وروحك</div>
        <h1>قريبٌ من القرآن،<br /><span>مطمئنٌّ بالذِّكر.</span></h1>
        <p className="hero-description">
          اجعل يومك أقرب إلى الله. اقرأ وردك، وتفقّد أذكارك، واعرف اتجاه القبلة — في مكان واحد صُمّم لك بمحبة.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#quran"><BookOpenText size={18} /> ابدأ القراءة <ChevronLeft size={17} /></a>
          <a className="button button-quiet" href="#adhkar">اكتشف الأذكار <ArrowDownLeft size={17} /></a>
        </div>
        <div className="hero-note"><Sparkles size={15} /><span>خطوة صغيرة كل يوم… تصنع فرقًا كبيرًا.</span></div>
      </div>

      <div id="today" className="hero-art" role="group" aria-label="تصميم ثلاثي الأبعاد لمصحف وهلال مضيء">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-moon"><span /></div>
        <div className="art-star star-one">✦</div>
        <div className="art-star star-two">✧</div>
        <div className="art-glow" />
        <div className="quran-plinth">
          <div className="plinth-top" />
          <div className="plinth-side" />
          <div className="quran-book">
            <div className="book-pages" />
            <div className="book-spine" />
            <div className="book-cover">
              <span className="book-corner top-right" />
              <span className="book-corner top-left" />
              <span className="book-corner bottom-right" />
              <span className="book-corner bottom-left" />
              <span className="book-emblem"><Sparkles size={20} /></span>
              <span className="book-title">الْقُرْآنُ<br />الْكَرِيمُ</span>
              <span className="book-rule" />
              <span className="book-subtitle">نُورٌ وَهُدًى</span>
            </div>
          </div>
        </div>
        <div className="art-float-card hijri-float">
          <span className="float-icon"><CalendarDays size={16} /></span>
          <span><small>اليوم بالتقويم الهجري</small><strong>{formatHijriDate(now)}</strong></span>
        </div>
        <div className="art-float-card verse-float">
          <span className="verse-quote">﴿</span>
          <span><small>آية اليوم</small><strong>وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ</strong><em>الحديد · ٤</em></span>
        </div>
        <div className="art-caption"><span className="caption-flourish">❋</span> {formatGregorianDate(now)}</div>
      </div>

      <div className="hero-scroll-hint"><span>اكتشف سكينة</span><ArrowUpLeft size={15} /></div>
    </section>
  );
}
