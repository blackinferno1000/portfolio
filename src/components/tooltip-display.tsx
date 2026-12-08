import { useState } from "react";
import { motion } from "motion/react";
import { useTooltipState } from "./tooltip-context";
import { TypewriterText } from "./typewriter-text";
import { AskBox } from "./ask-box";

const IDLE_TEXT =
  "Welcome! Hover or tap any section to learn more, or ask me a question.";

// JRPG-style dialogue box. Sticks to the bottom of the screen so it stays
// visible while scrolling. Shows the current tooltip, or the "Ask me" box.
export function TooltipDisplay() {
  const { text } = useTooltipState();
  const [asking, setAsking] = useState(false);
  const message = text ?? IDLE_TEXT;

  return (
    <section className="window sticky bottom-4 z-40 flex min-h-14 items-start gap-3 rounded-md px-4 py-3 font-pixel shadow-[0_4px_16px_rgb(0_0_0/0.35)]">
      <div className="min-w-0 flex-1">
        {asking ? (
          <AskBox onClose={() => setAsking(false)} />
        ) : (
          <>
            {/* Screen readers get the full text once; the animation is aria-hidden */}
            <p className="sr-only" aria-live="polite">
              {message}
            </p>
            <TypewriterText key={message} text={message} />
          </>
        )}
      </div>
      {!asking && (
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="button"
          >
            Ask me
          </button>
          {text && (
            <motion.span
              aria-hidden
              className="text-sm"
              animate={{ opacity: [1, 0] }}
              transition={{
                duration: 0.4,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            >
              ▼
            </motion.span>
          )}
        </div>
      )}
    </section>
  );
}
