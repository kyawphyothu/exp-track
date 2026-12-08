import { describe, expect, it } from "@jest/globals";

import { categoryColor, otherColor } from "./chart-colors";

describe("categoryColor", () => {
  it("gives the top five ranks their own hue, in order", () => {
    expect(categoryColor("light", 0)).toBe("#2F6FB3");
    expect(categoryColor("light", 4)).toBe("#B9548A");
    expect(categoryColor("dark", 0)).toBe("#5089CF");
  });

  it("gives every later rank the Other gray", () => {
    expect(categoryColor("light", 5)).toBe(otherColor("light"));
    expect(categoryColor("light", 9)).toBe("#8A8378");
    expect(categoryColor("dark", 7)).toBe("#78726A");
  });
});
