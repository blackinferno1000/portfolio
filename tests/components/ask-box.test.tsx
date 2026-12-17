import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AskBox, SUGGESTIONS } from "../../src/components/ask-box";

afterEach(() => vi.unstubAllGlobals());

describe("AskBox", () => {
  it("asks a suggested question in one click", async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init: RequestInit) =>
        new Response("He built a RAG app."),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<AskBox onClose={() => {}} />);

    await userEvent.click(screen.getByRole("button", { name: SUGGESTIONS[0] }));

    expect(JSON.parse(fetchMock.mock.calls[0]![1].body as string)).toEqual({
      question: SUGGESTIONS[0],
    });
    expect(await screen.findAllByText("He built a RAG app.")).not.toHaveLength(
      0,
    );
  });

  it("shows the narrator pondering until the first words arrive", async () => {
    // A request that never resolves, like the model's thinking pause
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );
    render(<AskBox onClose={() => {}} />);

    await userEvent.click(screen.getByRole("button", { name: SUGGESTIONS[0] }));

    expect(screen.getByText(/The narrator ponders/)).toBeTruthy();
  });

  it("links only the site's own profile URLs in an answer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            "Ask him at linkedin.com/in/seanlightfoot or evil.example.com.",
          ),
      ),
    );
    render(<AskBox onClose={() => {}} />);

    await userEvent.click(screen.getByRole("button", { name: SUGGESTIONS[0] }));

    const link = await screen.findByRole("link");
    expect(link.getAttribute("href")).toBe(
      "https://www.linkedin.com/in/seanlightfoot/",
    );
    expect(link.textContent).toBe("linkedin.com/in/seanlightfoot");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
