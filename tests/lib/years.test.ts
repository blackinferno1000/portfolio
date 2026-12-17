import { describe, expect, it } from "vitest";
import { yearsSince } from "../../src/lib/years";

const dec2026 = new Date(2026, 11, 15);

describe("yearsSince", () => {
  it("counts whole years from a start year", () => {
    expect(yearsSince(2019, 1, dec2026)).toBe(7);
    expect(yearsSince(2020, 1, dec2026)).toBe(6);
  });

  it("only counts a year once its anniversary month arrives", () => {
    expect(yearsSince(2022, 4, dec2026)).toBe(4);
    expect(yearsSince(2022, 4, new Date(2027, 2, 31))).toBe(4);
    expect(yearsSince(2022, 4, new Date(2027, 3, 1))).toBe(5);
  });
});
