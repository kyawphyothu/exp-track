import type { ReactNode } from "react";

import { AppText } from "./app-text";

/** The one-line explanation at the top of a list screen. */
export function ScreenIntro({ children }: { children: ReactNode }) {
  return (
    <AppText tone="muted" className="pt-3 pb-2">
      {children}
    </AppText>
  );
}
