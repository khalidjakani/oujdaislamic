import { useState } from "react";
import { BookOpen, Compass, Heart, Menu, MoonStar, X } from "lucide-react";

const links = [
  { href: "#quran", label: "القرآن", Icon: BookOpen },
  { href: "#adhkar", label: "الأذكار", Icon: MoonStar },
  { href: "#qibla", label: "القبلة", Icon: Compass },
  { href: "#tasbih", label: "المسبحة", Icon: Heart },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner shell">
        <a className="brand" href="#home" aria-label="سكينة — إلى الرئيسية">
          <span className="brand-mark" aria-hidden="true"><MoonStar size={22} strokeWidth={1.7} /></span>
          <span className="brand-copy">
            <strong>سَكينة</strong>
            <small>رفيق يومك مع القرآن والذكر</small>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="التنقل الرئيسي">
          {links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>

        <a className="header-cta" href="#prayers"><span className="status-dot" /> ابدأ وردك اليوم</a>
        <button
          type="button"
          className="mobile-menu-button"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {open && (
        <nav className="mobile-nav shell" aria-label="التنقل للجوال">
          {links.map(({ href, label, Icon }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              <Icon size={17} strokeWidth={1.8} /> {label}
            </a>
          ))}
          <a href="#prayers" onClick={() => setOpen(false)}>مواقيت الصلاة</a>
        </nav>
      )}
    </header>
  );
}
