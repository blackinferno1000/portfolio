import { describe, expect, it } from "vitest";
import { findNext } from "../../src/components/use-arrow-navigation";

const rect = (x: number, y: number, w = 100, h = 50) =>
  ({ left: x, top: y, width: w, height: h }) as DOMRect;
const el = (name: string) => ({ name }) as unknown as Element;

describe("findNext", () => {
  // Layout: A | B on top row, C below A, D below B
  const A = rect(0, 0),
    B = rect(200, 0),
    C = rect(0, 100),
    D = rect(200, 100);
  const items = [
    { el: el("B"), rect: B },
    { el: el("C"), rect: C },
    { el: el("D"), rect: D },
  ];

  it("moves to the item directly below rather than diagonally", () => {
    expect(findNext(A, items, "down")).toBe(items[1].el);
  });

  it("moves right along the row", () => {
    expect(findNext(A, items, "right")).toBe(items[0].el);
  });

  it("returns null when nothing lies in that direction", () => {
    expect(findNext(A, items, "up")).toBeNull();
    expect(findNext(A, items, "left")).toBeNull();
  });
});
