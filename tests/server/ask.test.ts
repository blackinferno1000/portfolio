import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock the SDK: stream() emits text deltas, then finishes (or fails).
const streamMock = vi.fn();
const clientOptions = vi.fn();
vi.mock("@anthropic-ai/sdk", () => {
  class APIError extends Error {
    constructor(
      public status?: number,
      public headers?: Headers,
    ) {
      super(`status ${status}`);
    }
  }
  class RateLimitError extends APIError {}
  class Anthropic {
    static APIError = APIError;
    static RateLimitError = RateLimitError;
    messages = { stream: streamMock };
    constructor(options: unknown) {
      clientOptions(options);
    }
  }
  return { default: Anthropic };
});

const sdk = async () =>
  (await import("@anthropic-ai/sdk")).default as unknown as {
    APIError: new (status?: number) => Error;
  };

function fakeStream(
  chunks: string[],
  {
    stop_reason = "end_turn",
    error,
  }: { stop_reason?: string; error?: Error } = {},
) {
  let onText: (t: string) => void = () => {};
  return {
    on: (_event: "text", cb: (t: string) => void) => {
      onText = cb;
    },
    finalMessage: async () => {
      chunks.forEach((c) => onText(c));
      if (error) throw error;
      return {
        stop_reason,
        usage: {
          input_tokens: 17,
          cache_read_input_tokens: 4297,
          cache_creation_input_tokens: 0,
          output_tokens: 300,
        },
      };
    },
    abort: vi.fn(),
  };
}

const post = (body: unknown, ip = "1.1.1.1") =>
  new Request("http://localhost/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });

describe("handleAsk", () => {
  beforeEach(() => {
    vi.resetModules(); // fresh rate limiter per test
    streamMock.mockReset();
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllEnvs());

  it("answers 503 without calling Claude when the API key is missing", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const { handleAsk } = await import("../../src/server/ask");
    const res = await handleAsk(post({ question: "hi" }));
    expect(res.status).toBe(503);
    expect(streamMock).not.toHaveBeenCalled();
  });

  it("rejects empty and over-long questions", async () => {
    const { handleAsk } = await import("../../src/server/ask");
    expect((await handleAsk(post({ question: "  " }))).status).toBe(400);
    expect((await handleAsk(post({ question: "x".repeat(301) }))).status).toBe(
      400,
    );
    expect((await handleAsk(post("not json"))).status).toBe(400);
    expect(streamMock).not.toHaveBeenCalled();
  });

  it("streams the answer as plain text", async () => {
    streamMock.mockReturnValue(
      fakeStream(["Six years, ", "mostly TypeScript."]),
    );
    const { handleAsk } = await import("../../src/server/ask");
    const res = await handleAsk(post({ question: "How experienced is Sean?" }));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("Six years, mostly TypeScript.");

    const params = streamMock.mock.calls[0][0];
    expect(params.model).toBe("claude-haiku-5-5");
    expect(params).not.toHaveProperty("fallbacks"); // a 400 on Haiku 5.5
    // Retries are left to the SDK's defaults
    expect(clientOptions).toHaveBeenCalledWith(undefined);
    expect(params.messages).toEqual([
      { role: "user", content: "How experienced is Sean?" },
    ]);
    expect(params.system[0].cache_control).toEqual({ type: "ephemeral" });
  });

  it("adds a note when the model declines", async () => {
    streamMock.mockReturnValue(fakeStream([], { stop_reason: "refusal" }));
    const { handleAsk } = await import("../../src/server/ask");
    const res = await handleAsk(post({ question: "Something off-topic" }));
    expect(await res.text()).toContain("can't help");
  });

  it("says so when an answer hits the token limit", async () => {
    streamMock.mockReturnValue(
      fakeStream(["Sean has"], { stop_reason: "max_tokens" }),
    );
    const { handleAsk } = await import("../../src/server/ask");
    const res = await handleAsk(post({ question: "Tell me everything" }));
    expect(await res.text()).toContain("ran out of breath");
  });

  it("rate-limits to 5 questions a minute per IP", async () => {
    streamMock.mockImplementation(() => fakeStream(["ok"]));
    const { handleAsk } = await import("../../src/server/ask");
    for (let i = 0; i < 5; i++) {
      expect(
        (await handleAsk(post({ question: "hi" }, "2.2.2.2"))).status,
      ).toBe(200);
    }
    expect((await handleAsk(post({ question: "hi" }, "2.2.2.2"))).status).toBe(
      429,
    );
    expect((await handleAsk(post({ question: "hi" }, "3.3.3.3"))).status).toBe(
      200,
    );
  });

  it("caps total questions per day across all IPs", async () => {
    streamMock.mockImplementation(() => fakeStream(["ok"]));
    const { handleAsk, GLOBAL_DAILY_LIMIT } =
      await import("../../src/server/ask");
    for (let i = 0; i < GLOBAL_DAILY_LIMIT; i++) {
      const res = await handleAsk(
        post({ question: "hi" }, `10.0.${i >> 8}.${i & 255}`),
      );
      expect(res.status).toBe(200);
    }
    const res = await handleAsk(post({ question: "hi" }, "9.9.9.9"));
    expect(res.status).toBe(429);
    expect(await res.text()).toContain("tomorrow");
  });

  it("reports an error that happens mid-answer", async () => {
    const { APIError } = await sdk();
    streamMock.mockReturnValueOnce(
      fakeStream(["Half an ans"], { error: new APIError(529) }),
    );
    const { handleAsk } = await import("../../src/server/ask");
    expect(
      await (await handleAsk(post({ question: "hi" }, "5.5.5.5"))).text(),
    ).toBe(
      "Half an ans\nThe narrator lost their train of thought. Please try again.",
    );
  });
  it("rate-limits by Netlify's client IP even if X-Forwarded-For changes", async () => {
    streamMock.mockImplementation(() => fakeStream(["ok"]));
    const { handleAsk } = await import("../../src/server/ask");
    const spoofed = (i: number) => {
      const req = post({ question: "hi" }, `6.6.6.${i}`);
      req.headers.set("x-nf-client-connection-ip", "7.7.7.7");
      return req;
    };
    for (let i = 0; i < 5; i++) await handleAsk(spoofed(i));
    expect((await handleAsk(spoofed(99))).status).toBe(429);
  });

  it("logs token usage for each answer without the question", async () => {
    streamMock.mockReturnValue(fakeStream(["Yes."]));
    const { handleAsk } = await import("../../src/server/ask");
    await (await handleAsk(post({ question: "secret question?" }))).text();

    const line = vi.mocked(console.log).mock.calls[0]![0] as string;
    expect(JSON.parse(line)).toMatchObject({
      event: "ask",
      cacheRead: 4297,
      output: 300,
    });
    expect(line).not.toContain("secret question");
  });
});
