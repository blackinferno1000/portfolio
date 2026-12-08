import { useLayoutEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTooltipState } from "./tooltip-context";

// Pixel-art glove on an 18 x 12 grid, drawn at 2x so pixels stay crisp
const HAND_W = 36;
const HAND_H = 24;

const OUTLINE =
  "M6 0h4v1h-4zM4 1h2v1h-2zM10 1h1v1h-1zM3 2h1v1h-1zM11 2h6v1h-6zM2 3h1v1h-1zM17 3h1v1h-1zM1 4h1v1h-1zM17 4h1v1h-1zM1 5h1v1h-1zM16 5h1v1h-1zM1 6h1v1h-1zM9 6h7v1h-7zM1 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM9 8h1v1h-1zM2 9h1v1h-1zM9 9h1v1h-1zM3 10h1v1h-1zM8 10h1v1h-1zM4 11h4v1h-4z";
const FILL =
  "M6 1h4v1h-4zM4 2h7v1h-7zM3 3h14v1h-14zM2 4h15v1h-15zM2 5h9v1h-9zM2 6h7v1h-7zM3 7h7v1h-7zM3 8h6v1h-6zM5 9h3v1h-3z";
const SHADE =
  "M11 5h5v1h-5zM2 7h1v1h-1zM2 8h1v1h-1zM3 9h2v1h-2zM8 9h1v1h-1zM4 10h4v1h-4z";

export function HandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 12"
      width={HAND_W}
      height={HAND_H}
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <path fill="#2b1c12" d={OUTLINE} />
      <path fill="#ffffff" d={FILL} />
      <path fill="#b5ab9c" d={SHADE} />
    </svg>
  );
}

type Position = { x: number; y: number };

// One hand for the whole site that glides to the hovered or tapped Tooltip,
// like a JRPG menu cursor. Hidden when the target is covered (e.g. by a
// modal), scrolled out of view, or gone.
export function TooltipPointer() {
  const { target } = useTooltipState();
  const [pos, setPos] = useState<Position | null>(null);

  useLayoutEffect(() => {
    if (!target) {
      setPos(null);
      return;
    }

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!target.isConnected) return setPos(null);
        const r = target.getBoundingClientRect();
        // Point at the vertical middle, or near the top of tall elements
        const y = r.top + Math.min(r.height / 2, 20);
        // Only show if the target is actually visible at that spot
        const hit = document.elementFromPoint(
          r.left + Math.min(8, r.width / 2),
          y,
        );
        if (!hit || !target.contains(hit)) return setPos(null);
        setPos({ x: Math.max(2, r.left - HAND_W - 2), y: y - HAND_H / 2 });
      });
    };

    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    // Re-check after any tap/click (e.g. a modal closing uncovers the target)
    window.addEventListener("pointerup", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointerup", measure);
    };
  }, [target]);

  const spring = { type: "spring", stiffness: 600, damping: 40 } as const;

  return (
    <AnimatePresence>
      {pos && (
        <motion.div
          key="pointer-hand"
          className="pointer-events-none fixed left-0 top-0 z-60"
          initial={{ opacity: 0, x: pos.x, y: pos.y }}
          animate={{ opacity: 1, x: pos.x, y: pos.y }}
          exit={{ opacity: 0 }}
          transition={{ x: spring, y: spring, opacity: { duration: 0.1 } }}
        >
          {/* Gentle bob toward the target */}
          <motion.div
            animate={{ x: [0, -3, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <HandIcon />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
