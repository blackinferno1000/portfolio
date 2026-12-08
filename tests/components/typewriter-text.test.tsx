import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TypewriterText } from "../../src/components/typewriter-text";

describe("TypewriterText", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("reveals the text one character at a time", () => {
    const { container } = render(<TypewriterText text="Hello" />);
    // Revealed text = everything before the invisible remainder
    const visible = () => {
      const p = container.querySelector("p")!;
      const hidden = p.querySelector(".invisible")!.textContent!;
      return p.textContent!.slice(0, p.textContent!.length - hidden.length);
    };

    expect(visible()).toBe("");
    act(() => vi.advanceTimersByTime(30 * 2));
    expect(visible()).toBe("He");
    act(() => vi.advanceTimersByTime(30 * 10));
    expect(visible()).toBe("Hello");
  });

  it("keeps the unrevealed text in the layout, invisibly", () => {
    const { container } = render(<TypewriterText text="Hello" />);
    expect(container.querySelector(".invisible")?.textContent).toBe("Hello");
  });
});
