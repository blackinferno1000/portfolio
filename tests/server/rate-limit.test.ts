import { describe, expect, it } from "vitest";
import { createRateLimiter } from "../../src/server/rate-limit";

describe("createRateLimiter", () => {
  it("blocks once a window is full and frees up as it slides", () => {
    const { allow } = createRateLimiter([{ limit: 2, ms: 1000 }]);
    expect(allow("a", 0)).toBe(true);
    expect(allow("a", 500)).toBe(true);
    expect(allow("a", 900)).toBe(false);
    expect(allow("b", 900)).toBe(true); // keys are independent
    expect(allow("a", 1001)).toBe(true); // the first hit has slid out
  });

  it("doesn't record blocked requests", () => {
    const { allow } = createRateLimiter([{ limit: 1, ms: 1000 }]);
    expect(allow("a", 0)).toBe(true);
    expect(allow("a", 999)).toBe(false);
    expect(allow("a", 1000)).toBe(true); // the blocked call didn't extend it
  });

  it("forgets keys that have gone quiet", () => {
    const limiter = createRateLimiter([{ limit: 5, ms: 1000 }]);
    limiter.allow("a", 0);
    limiter.allow("b", 0);
    expect(limiter.size()).toBe(2);
    limiter.allow("c", 120_000); // past the sweep interval and the window
    expect(limiter.size()).toBe(1);
  });
});
