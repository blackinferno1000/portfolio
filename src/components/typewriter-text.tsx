import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const MS_PER_CHAR = 30;

// Reveals text one character at a time. The unrevealed rest is rendered
// invisibly so the layout and line wrapping never shift while typing.
export function TypewriterText({ text }: { text: string }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduceMotion) return setShown(text.length);
    let n = 0;
    setShown(0);
    const id = setInterval(() => {
      setShown(++n);
      if (n >= text.length) clearInterval(id);
    }, MS_PER_CHAR);
    return () => clearInterval(id);
  }, [text, reduceMotion]);

  return (
    <p aria-hidden>
      {text.slice(0, shown)}
      <span className="invisible">{text.slice(shown)}</span>
    </p>
  );
}
