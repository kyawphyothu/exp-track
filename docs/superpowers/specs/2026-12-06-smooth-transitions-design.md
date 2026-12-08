# Smooth screen transitions

## Why

Moving between screens feels abrupt:

- Every screen flashes "Loading…" for a moment before its content appears.
- Tabs cut over instantly.
- Forms that should rise like sheets open exactly like ordinary pages, because Android ignores `presentation: "modal"` unless an animation is set.

The goal is calm, predictable motion that matches the "calm ledger" direction.

## Goals

- No loading flash when data arrives quickly.
- One consistent animation per kind of navigation:
  - Pages slide in from the right.
  - Forms slide up from the bottom.
  - Tabs fade.

## Non-goals

- Shared-element, spring or custom Reanimated transitions.
- Animating list rows when they change.
- Visual consistency work (selected states, headings, spacing). That comes next, separately.

## Anti-goals

- Motion that slows the app down or calls attention to itself.
- A spinner that blinks on screen for a few frames.

## Approaches considered

- **A. Platform animations and a tab fade (chosen).** Built-in native-stack animations, a fade of about 150 ms between tabs, and a delayed loading indicator.
- B. The same, but tabs switch instantly. Rejected: the instant cut feels abrupt next to the sliding pages.
- C. Custom animations. Rejected: heavier, against the design direction, and easy to make janky.

## Design

1. **Delayed loading indicator**
   - `LoadingState` (`components/common/states.tsx`) renders an empty background-colored view for its first 300 ms.
   - After that it shows the spinner and label as it does now.
   - The view keeps its `flex-1` layout, so nothing jumps when content arrives.
   - The timer is cleared when the component unmounts.
2. **Stack animations** (`app/_layout.tsx`)
   - `screenOptions.animation: "slide_from_right"`.
   - Every route with `presentation: "modal"` also gets `animation: "slide_from_bottom"`.
   - These are set through a shared `formSheet` options object, so the 11 form routes can't drift apart.
3. **Tab fade** (`app/(tabs)/_layout.tsx`)
   - `screenOptions.animation: "fade"`, using the default timing (about 150 ms).
4. **AGENTS.md**
   - Change the motion line to: "Motion is the platform default: pages slide from the right, forms slide up, tabs cross-fade, press feedback."

## Left to the builder

- The exact delay: 300 ms, unless that feels wrong on the device.
- Whether `+not-found` and the `(tabs)` group need their animation overridden. Probably not.

## Verification

- `make check` passes.
- On the Pixel 9 emulator, in light and dark mode:
  - Open a page (an account, Categories) and confirm it slides from the right.
  - Open a form (New entry, Edit account) and confirm it slides up.
  - Switch tabs and confirm they fade.
  - Take frame grabs during each transition to confirm no "Loading…" text appears.
