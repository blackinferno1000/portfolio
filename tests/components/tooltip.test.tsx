import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tooltip } from "../../src/components/tooltip";
import {
  TooltipProvider,
  useTooltipState,
} from "../../src/components/tooltip-context";

function CurrentText() {
  const { text } = useTooltipState();
  return <output>{text ?? "none"}</output>;
}

function setup() {
  render(
    <TooltipProvider>
      <Tooltip description="Bio flavour">Bio</Tooltip>
      <CurrentText />
    </TooltipProvider>,
  );
  return {
    section: screen.getByText("Bio"),
    output: screen.getByRole("status"),
  };
}

describe("Tooltip", () => {
  it("sets the text on mouse hover and clears it on leave", () => {
    const { section, output } = setup();
    fireEvent.pointerEnter(section, { pointerType: "mouse" });
    expect(output.textContent).toBe("Bio flavour");
    fireEvent.pointerLeave(section, { pointerType: "mouse" });
    expect(output.textContent).toBe("none");
  });

  it("ignores touch hover but responds to a tap", () => {
    const { section, output } = setup();
    fireEvent.pointerEnter(section, { pointerType: "touch" });
    expect(output.textContent).toBe("none");
    fireEvent.click(section);
    expect(output.textContent).toBe("Bio flavour");
  });

  it("sets the text on keyboard focus", () => {
    const { section, output } = setup();
    act(() => section.focus());
    expect(output.textContent).toBe("Bio flavour");
  });
});
