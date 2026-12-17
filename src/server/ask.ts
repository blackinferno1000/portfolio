// Handler for POST /api/ask: validates the question, rate-limits by IP and
// streams Claude's answer back as plain text.
import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT } from "./ask-context";
import { createRateLimiter } from "./rate-limit";
import { MAX_QUESTION_LENGTH } from "../lib/ask";

const DAY = 24 * 60 * 60_000;
export const GLOBAL_DAILY_LIMIT = 500;

const perIp = createRateLimiter([
  { limit: 5, ms: 60_000 },
  { limit: 30, ms: DAY },
]);
// Caps total spend even if the per-IP limit is dodged (e.g. by rotating a
// spoofed X-Forwarded-For on a host that doesn't overwrite it).
const sitewide = createRateLimiter([{ limit: GLOBAL_DAILY_LIMIT, ms: DAY }]);

// The SDK's default retries (2, with backoff) cover dropped connections,
// rate limits, overload and other server errors before the stream starts.
let client: Anthropic | undefined;
const getClient = () => (client ??= new Anthropic());

function openStream(question: string) {
  return getClient().messages.stream({
    // Haiku is quick and cheap, and the answers only need what's in the
    // prompt. It has no server-side fallback model, so there's no `fallbacks`.
    model: "claude-haiku-5-5",
    // Thinking happens in hidden blocks before the answer (only text is sent to
    // the visitor) and shares this budget. Answers peak near 1,800 tokens, so
    // this leaves plenty of room; unused tokens cost nothing.
    max_tokens: 8192,
    output_config: { effort: "high" },
    system: [
      {
        type: "text",
        text: SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: question }],
  });
}

const text = (body: string, status: number) =>
  new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });

// Netlify sets x-nf-client-connection-ip itself, so clients can't spoof it.
// Elsewhere fall back to X-Forwarded-For, which is only trustworthy behind a
// proxy that overwrites it; the site-wide cap is the backstop when it isn't.
function clientIp(request: Request) {
  return (
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function handleAsk(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as {
    question?: unknown;
  } | null;
  const question =
    typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return text(
      `Please ask a question between 1 and ${MAX_QUESTION_LENGTH} characters.`,
      400,
    );
  }

  if (!perIp.allow(clientIp(request))) {
    return text("The narrator needs a short rest. Try again in a minute.", 429);
  }
  if (!sitewide.allow("all")) {
    return text(
      "The narrator has answered enough for today. Come back tomorrow!",
      429,
    );
  }

  // Check up front: the SDK only fails on the first request without a key
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set");
    return text("The narrator isn't available right now.", 503);
  }

  const encoder = new TextEncoder();
  const stream = openStream(question);
  const started = Date.now();
  let cancelled = false;

  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (s: string) => controller.enqueue(encoder.encode(s));
      stream.on("text", send);
      try {
        const message = await stream.finalMessage();
        // Token counts and timing for the host's function logs, to watch cost
        // and speed; the question itself isn't logged
        const { usage } = message;
        console.log(
          JSON.stringify({
            event: "ask",
            ms: Date.now() - started,
            stop: message.stop_reason,
            input: usage.input_tokens,
            cacheRead: usage.cache_read_input_tokens,
            cacheWrite: usage.cache_creation_input_tokens,
            output: usage.output_tokens,
          }),
        );
        if (message.stop_reason === "refusal") {
          send("\nThe narrator can't help with that one.");
        } else if (message.stop_reason === "max_tokens") {
          send(
            "…\nThe narrator ran out of breath. Try asking something narrower.",
          );
        }
      } catch (error) {
        if (cancelled) return;
        // Shows the real cause in the host's function logs
        console.error("Ask failed:", error);
        send(
          error instanceof Anthropic.RateLimitError
            ? "\nThe narrator is busy. Try again shortly."
            : "\nThe narrator lost their train of thought. Please try again.",
        );
      }
      if (!cancelled) controller.close();
    },
    // The visitor closed the box or left: stop paying for tokens
    cancel() {
      cancelled = true;
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
