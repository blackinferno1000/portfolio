import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { MAX_QUESTION_LENGTH } from "../lib/ask";
import { splitLinks } from "../lib/links";

type Status = "idle" | "loading" | "streaming" | "done";

// One-click starters so visitors don't face a blank input
export const SUGGESTIONS = [
  "What has he built with LLMs?",
  "What's his backend experience?",
  "Is he open to new roles?",
];

// Phones skip autofocus so the suggested questions show first, instead of
// the on-screen keyboard covering half the screen before anyone types.
const hasMouse = () => window.matchMedia?.("(pointer: fine)").matches ?? false;

// "Ask me" mode of the dialogue box: sends a question to /api/ask and
// streams the narrator's answer in as it arrives.
export function AskBox({ onClose }: { onClose: () => void }) {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const abort = useRef<AbortController | null>(null);

  // Closing the box mid-answer cancels the request; the server then aborts
  // the Claude stream so no more tokens are billed.
  useEffect(() => () => abort.current?.abort(), []);

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q) return;
    abort.current?.abort();
    abort.current = new AbortController();
    setAsked(q);
    setAnswer("");
    setStatus("loading");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
        signal: abort.current.signal,
      });
      if (!res.ok || !res.body) {
        setAnswer(await res.text());
        return setStatus("done");
      }
      setStatus("streaming");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((a) => a + decoder.decode(value, { stream: true }));
      }
      setStatus("done");
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setAnswer("Couldn't reach the narrator. Please try again.");
      setStatus("done");
    }
  }

  // Keep what has arrived so far and end the answer early
  function stop() {
    abort.current?.abort();
    setStatus("done");
  }

  function reset() {
    abort.current?.abort();
    setQuestion("");
    setAnswer("");
    setStatus("idle");
  }

  if (status === "idle") {
    return (
      <div className="flex flex-col gap-2">
        <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
          <label htmlFor="ask-input" className="font-pixel">
            Ask ▸
          </label>
          <input
            id="ask-input"
            autoFocus={hasMouse()}
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
            placeholder="Ask about my experience, projects or skills"
            className="min-w-0 flex-1 rounded-sm bg-cream/40 px-2 py-1 placeholder:text-ink/50 focus:outline-2 focus:outline-accent"
          />
          <button type="submit" className="button">
            Send
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="px-1 text-xl"
          >
            ×
          </button>
        </form>
        <ul aria-label="Suggested questions" className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                onClick={() => ask(suggestion)}
                className="rounded-full bg-cream/40 px-2.5 py-0.5 text-sm hover:bg-accent"
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm opacity-70">“{asked}”</p>
      {/* Regular font for longer reading; capped so long answers scroll inside
          the box instead of pushing its top off short screens */}
      <p
        aria-busy={status !== "done"}
        // Focusable so keyboard users can scroll a long answer
        tabIndex={0}
        className="max-h-[50dvh] overflow-y-auto rounded-sm font-sans focus-visible:outline-2 focus-visible:outline-accent"
      >
        {answer
          ? splitLinks(answer).map((part, i) =>
              typeof part === "string" ? (
                part
              ) : (
                <a
                  key={i}
                  href={part.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Long URLs have no spaces to break at, so let them wrap anywhere
                  className="font-semibold underline wrap-anywhere"
                >
                  {part.text}
                </a>
              ),
            )
          : status !== "done" && <Pondering />}
      </p>
      {/* Announce the whole answer once it's finished */}
      <p className="sr-only" aria-live="polite">
        {status === "done" ? answer : ""}
      </p>
      {status !== "done" && (
        <div>
          <button type="button" onClick={stop} className="button">
            Stop
          </button>
        </div>
      )}
      {status === "done" && (
        <div className="flex gap-2">
          <button type="button" onClick={reset} className="button">
            Ask another
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-2 font-semibold underline"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

// Shown while the model thinks before its first word (a few seconds), so the
// wait reads as part of the game rather than a stall
function Pondering() {
  return (
    <span>
      The narrator ponders
      <span aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          >
            .
          </motion.span>
        ))}
      </span>
    </span>
  );
}
