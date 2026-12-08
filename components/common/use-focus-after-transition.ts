import { useNavigation } from "expo-router";
import { useEffect, type RefObject } from "react";

const FALLBACK_MS = 600;

type TransitionEvent = { data?: { closing?: boolean } };
type Listenable = {
  addListener: (event: "transitionStart" | "transitionEnd", listener: (e: TransitionEvent) => void) => () => void;
};

/** Focuses after the screen finishes sliding in, so the keyboard doesn't rise mid-animation. */
export function useFocusAfterTransition(ref: RefObject<unknown>, enabled: boolean) {
  const navigation = useNavigation() as unknown as Listenable;

  useEffect(() => {
    if (!enabled) return;
    let done = false;
    const focus = () => {
      if (done) return;
      done = true;
      (ref.current as { focus?: () => void } | null)?.focus?.();
    };
    // Covers a form that mounts after the slide has already finished.
    const fallback = setTimeout(focus, FALLBACK_MS);
    const offStart = navigation.addListener("transitionStart", (e) => {
      if (!e.data?.closing) clearTimeout(fallback);
    });
    const offEnd = navigation.addListener("transitionEnd", (e) => {
      if (!e.data?.closing) focus();
    });
    return () => {
      done = true;
      offStart();
      offEnd();
      clearTimeout(fallback);
    };
  }, [enabled, navigation, ref]);
}
