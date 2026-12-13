import { describe, expect, it } from "vitest";
import { angularDifference, distanceToMakkahKm, isValidCoordinates, qiblaBearing } from "../src/lib/qibla";

describe("Qibla calculations", () => {
  it("points north from a location directly south of the Kaaba", () => {
    expect(qiblaBearing(0, 39.826206)).toBeCloseTo(0, 4);
  });

  it("returns a valid bearing from Paris", () => {
    const bearing = qiblaBearing(48.8566, 2.3522);
    expect(bearing).toBeGreaterThanOrEqual(0);
    expect(bearing).toBeLessThan(360);
  });

  it("returns zero distance at the Kaaba", () => {
    expect(distanceToMakkahKm(21.422487, 39.826206)).toBeCloseTo(0, 6);
  });

  it("rejects invalid coordinates", () => {
    expect(isValidCoordinates(91, 0)).toBe(false);
    expect(isValidCoordinates(0, Number.NaN)).toBe(false);
    expect(() => qiblaBearing(91, 0)).toThrow(RangeError);
  });

  it("computes the shortest angular gap across north", () => {
    expect(angularDifference(359, 1)).toBe(2);
  });
});
