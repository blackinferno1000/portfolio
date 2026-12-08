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
});
