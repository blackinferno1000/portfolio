import {
  useState,
  createContext,
  useContext,
  useCallback,
  type ReactNode,
} from "react";

type TooltipState = { text: string | null; target: HTMLElement | null };
type TooltipSetter = (text: string | null, target?: HTMLElement | null) => void;

const TooltipStateContext = createContext<TooltipState>({
  text: null,
  target: null,
});
// Split into two contexts so components that only set the tooltip don't
// re-render every time it changes
const TooltipSetterContext = createContext<TooltipSetter | null>(null);

// Current tooltip text and the element it belongs to (for the pointer hand)
export function useTooltipState() {
  return useContext(TooltipStateContext);
}

export function useTooltipSetter() {
  const context = useContext(TooltipSetterContext);
  if (!context) {
    throw new Error("useTooltipSetter must be used within a TooltipProvider");
  }
  return context;
}

export function TooltipProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TooltipState>({
    text: null,
    target: null,
  });
  const setTooltip = useCallback<TooltipSetter>(
    (text, target = null) => setState({ text, target }),
    [],
  );

  return (
    <TooltipSetterContext value={setTooltip}>
      <TooltipStateContext value={state}>{children}</TooltipStateContext>
    </TooltipSetterContext>
  );
}
