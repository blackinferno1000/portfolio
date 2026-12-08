import { useEffect } from "react";

type Direction = "up" | "down" | "left" | "right";

const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const center = (r: DOMRect) => ({
  x: r.left + r.width / 2,
  y: r.top + r.height / 2,
});

// Picks the candidate closest to `from` in the given direction. Off-axis
// distance counts double so "down" prefers the item directly below over
// one diagonally closer. Exported for tests.
export function findNext(
  from: DOMRect,
  candidates: { el: Element; rect: DOMRect }[],
  dir: Direction,
): Element | null {
  const a = center(from);
  let best: Element | null = null;
  let bestScore = Infinity;
  for (const { el, rect } of candidates) {
    const b = center(rect);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const along =
      dir === "up" ? -dy : dir === "down" ? dy : dir === "left" ? -dx : dx;
    if (along <= 1) continue; // not in that direction
    const across = dir === "up" || dir === "down" ? Math.abs(dx) : Math.abs(dy);
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

// JRPG-menu style keyboard navigation: arrow keys move focus between
// [data-tooltip] sections; focus then updates the dialogue box and glove.
export function useArrowNavigation() {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const dir = KEYS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement
      )
        return;

      const items = [
        ...document.querySelectorAll<HTMLElement>("[data-tooltip]"),
      ]
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width > 0 && rect.height > 0);
      if (items.length === 0) return;

      const current =
        active instanceof HTMLElement ? active.closest("[data-tooltip]") : null;
      const next = current
        ? findNext(
            current.getBoundingClientRect(),
            items.filter(
              ({ el }) =>
                el !== current &&
                !el.contains(current) &&
                !current.contains(el),
            ),
            dir,
          )
        : items[0].el;
      if (next instanceof HTMLElement) {
        e.preventDefault();
        next.focus();
        next.scrollIntoView({ block: "nearest" });
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}
