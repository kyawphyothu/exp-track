import { useEffect } from "react";
import { AppState } from "react-native";

import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";
import { plural } from "@/lib/plural";

import { runDueRecurring } from "./run-due-recurring";

/** Catches up on due recurring entries at launch and whenever the app returns to the foreground. */
export function useRecurringRunner() {
  useEffect(() => {
    const run = () => {
      try {
        const added = runDueRecurring();
        if (added > 0) notify(`Added ${plural(added, "recurring entry", "recurring entries")}`);
      } catch (e) {
        notify(`Recurring entries failed: ${errorMessage(e)}`);
      }
    };
    run();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });
    return () => sub.remove();
  }, []);
}
