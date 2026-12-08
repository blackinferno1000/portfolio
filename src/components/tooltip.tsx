import type { ReactNode } from "react";
import { useTooltipSetter } from "./tooltip-context";

// Shows `description` in the dialogue box (and moves the pointer hand here)
// on mouse hover, tap/click, or keyboard focus.
export function Tooltip({
  children,
  description,
  className = "",
}: {
  children?: ReactNode;
  description: string;
  className?: string;
}) {
  const setTooltip = useTooltipSetter();
  return (
    <div
      tabIndex={0}
      data-tooltip
      className={`cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
      // Hover is mouse-only; touch "hover" events are unreliable
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setTooltip(description, e.currentTarget);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setTooltip(null);
      }}
      onFocus={(e) => {
        // Only react to focus on this element itself, not focused children
        if (e.target === e.currentTarget)
          setTooltip(description, e.currentTarget);
      }}
      // Stop here so a parent Tooltip doesn't replace this one's text
      onClick={(e) => {
        e.stopPropagation();
        setTooltip(description, e.currentTarget);
      }}
    >
      {children}
    </div>
  );
}
