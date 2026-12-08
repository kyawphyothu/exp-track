# Smooth screen transitions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the loading flash and give pages, forms and tabs one consistent animation each.

**Architecture:**

- `LoadingState` waits 300 ms before it draws the spinner.
- The root native stack defaults to `slide_from_right`, and form routes share a `formSheet` options object that adds `slide_from_bottom`.
- The tab navigator cross-fades.

**Tech Stack:** Expo SDK 58, expo-router native stack (react-native-screens), `expo-router/js-tabs` (bottom tabs with `animation: "fade"`).

**Spec:** `docs/superpowers/specs/2026-12-06-smooth-transitions-design.md`

## Global Constraints

- No new dependencies.
- Use only the built-in animation names: `slide_from_right`, `slide_from_bottom`, and `fade` for tabs.
- Loading delay: 300 ms.
- UI text plain, in sentence case, with no em dashes. Comments explain why, in one line.

## Review Focus

- **A slow load still shows the spinner, with its label, after 300 ms.** Check this by hand: put a temporary `await new Promise(r => setTimeout(r, 1500))` in one fetcher, look at the screen, then remove it.
- **Leaving a screen during its 300 ms wait leaves no timer behind and no warning about updating an unmounted component.** Check this by navigating back straight away.
- **Every route with `presentation: "modal"` slides up.** Check with `grep -c formSheet app/_layout.tsx`; the count must equal the number of form routes, 11, plus the declaration.
- **Screens that already have data don't flash anything when they re-render.** `useLiveData` only reports loading while `data` is undefined, so this needs no change.
- **The back gesture and back button still reverse each animation.** Check on the emulator.

No unit test: the repo has no component-render test setup (`testMatch` is `**/*.test.ts`), and adding one would need a new dependency. The behavior is checked on the device instead.

---

### Task 1: Delayed loading indicator

**Files:** Modify `components/common/states.tsx` (`LoadingState`).

- [ ] Add `const LOADING_DELAY_MS = 300`.
- [ ] Give `LoadingState` a `visible` state that a `setTimeout` in `useEffect` turns on after the delay. The cleanup clears the timer.
- [ ] Before the delay, render `<View className="flex-1 bg-background" />`.
- [ ] After the delay, render the current spinner and label.
- [ ] Run `make check`. Expected: pass.

### Task 2: Stack and tab animations

**Files:** Modify `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `AGENTS.md`.

- [ ] In `app/_layout.tsx`:
  - Add `const formSheet = { presentation: "modal", animation: "slide_from_bottom" } as const;`.
  - Add `animation: "slide_from_right"` to the Stack `screenOptions`.
  - Replace every `presentation: "modal"` with `...formSheet`.
- [ ] In `app/(tabs)/_layout.tsx`, add `animation: "fade"` to the Tabs `screenOptions`.
- [ ] In `AGENTS.md`, change the motion bullet to: "Motion is the platform default: pages slide from the right, forms slide up, tabs cross-fade, press feedback."
- [ ] Run `make check`. Expected: pass.
- [ ] On the emulator, in light and dark mode, check every Review Focus line, grabbing frames during transitions.
