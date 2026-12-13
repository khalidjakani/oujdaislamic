import { BookOpen, CalendarDays, Compass, Heart, MoonStar, Sunrise } from "lucide-react";

const features = [
  { href: "#quran", title: "القرآن الكريم", desc: "تلاوة وتدبّر", Icon: BookOpen, tone: "mint" },
  { href: "#adhkar", title: "الأذكار اليومية", desc: "وردك محفوظ اليوم", Icon: MoonStar, tone: "gold" },
  { href: "#prayers", title: "مواقيت الصلاة", desc: "حسب موقعك", Icon: Sunrise, tone: "sand" },
  { href: "#qibla", title: "بوصلة القبلة", desc: "اتجاه دقيق وبسيط", Icon: Compass, tone: "blue" },
  { href: "#tasbih", title: "المسبحة الرقمية", desc: "تسبيح بلا انقطاع", Icon: Heart, tone: "rose" },
  { href: "#today", title: "التاريخ الهجري", desc: "أم القرى مباشرة", Icon: CalendarDays, tone: "mint" },
];

export default function FeatureStrip() {
  return (
    <section className="feature-strip shell" aria-label="أقسام سكينة">
      {features.map(({ href, title, desc, Icon, tone }) => (
        <a className="feature-link" href={href} key={href}>
          <span className={`feature-icon feature-${tone}`}><Icon size={19} strokeWidth={1.7} /></span>
          <span className="feature-copy"><strong>{title}</strong><small>{desc}</small></span>
        </a>
      ))}
    </section>
  );
}
