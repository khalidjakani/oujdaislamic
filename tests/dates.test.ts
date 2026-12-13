import { describe, expect, it } from "vitest";
import { formatHijriDate, getNextMidnightDelay, localDateKey } from "../src/lib/dates";

describe("calendar helpers", () => {
  it("creates a local-date key without shifting a user's date to UTC", () => {
    const localDate = new Date(2026, 2, 8, 0, 15);
    expect(localDateKey(localDate)).toBe("2026-03-08");
  });

  it("schedules the next refresh just after local midnight", () => {
    const almostMidnight = new Date(2026, 6, 3, 23, 59, 30);
    expect(getNextMidnightDelay(almostMidnight)).toBe(30_100);
  });

  it("formats an Umm al-Qura date in Arabic", () => {
    expect(formatHijriDate(new Date(2026, 0, 1))).toMatch(/هـ$/);
  });
});
