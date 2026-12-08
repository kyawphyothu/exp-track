import type { ColorScheme } from "./tokens";

// Checked for colorblind separation on each background. SVG fills need hex, so there is no CSS mirror in global.css.
const HUES = {
  light: ["#2F6FB3", "#C9702F", "#14917E", "#A8820C", "#B9548A"],
  dark: ["#5089CF", "#CF7A3A", "#23A08A", "#B8902A", "#C86E9C"],
} as const;
const OTHER = { light: "#8A8378", dark: "#78726A" } as const;

/** Rank from which categories share the "Other" gray. */
export const OTHER_RANK = HUES.light.length;

/** Color for a category by its rank by amount, largest first, so the ring and the bars agree. */
export function categoryColor(scheme: ColorScheme, rank: number): string {
  return rank >= 0 && rank < OTHER_RANK ? HUES[scheme][rank] : OTHER[scheme];
}

export function otherColor(scheme: ColorScheme): string {
  return OTHER[scheme];
}
