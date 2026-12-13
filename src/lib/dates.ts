export interface HijriParts {
  day: string;
  month: string;
  year: string;
}

const HIJRI_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
};

export function getHijriParts(date: Date = new Date()): HijriParts {
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", HIJRI_OPTIONS);
  } catch {
    formatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", HIJRI_OPTIONS);
  }
  const parts = formatter.formatToParts(date);
  const find = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "—";
  return { day: find("day"), month: find("month"), year: find("year") };
}

export function formatHijriDate(date: Date = new Date()): string {
  const { day, month, year } = getHijriParts(date);
  return `${day} ${month} ${year} هـ`;
}

export function formatGregorianDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("ar", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getNextMidnightDelay(now: Date = new Date()): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return Math.max(1_000, midnight - now.getTime() + 100);
}
