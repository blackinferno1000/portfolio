import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "./tooltip-context";
import { TooltipDisplay } from "./tooltip-display";
import { TooltipPointer } from "./pointer-hand";
import { Navigation } from "./navigation";
import { Footer } from "./footer";
import { useArrowNavigation } from "./use-arrow-navigation";

export function Wrapper({ children }: { children: ReactNode }) {
  useArrowNavigation();
  return (
    // reducedMotion="user" turns off animations for people who ask their OS to
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        {/* Fills the screen on short pages so the dialogue box still sits
            at the bottom */}
        <div className="flex min-h-dvh flex-col p-4 md:p-8">
          <Navigation />
          {/* Content and dialogue box share one width on every page */}
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
            <main className="flex flex-1 flex-col py-4">{children}</main>
            <TooltipDisplay />
          </div>
          <Footer />
          <TooltipPointer />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
