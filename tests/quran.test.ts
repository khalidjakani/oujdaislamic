import { describe, expect, it } from "vitest";
import { SURAHS } from "../src/data/quran";

describe("Quran metadata", () => {
  it("contains all 114 surahs in canonical order", () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.map((surah) => surah.number)).toEqual(Array.from({ length: 114 }, (_, index) => index + 1));
  });

  it("has valid verse counts for every surah", () => {
    expect(SURAHS.every((surah) => surah.verses > 0 && surah.name.length > 0)).toBe(true);
    expect(SURAHS.reduce((sum, surah) => sum + surah.verses, 0)).toBe(6236);
  });
});
