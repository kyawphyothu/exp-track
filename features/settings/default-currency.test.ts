import { describe, expect, it } from "@jest/globals";

import { defaultFirst, pickDefault } from "./default-currency";

const list = [{ code: "MMK" }, { code: "THB" }, { code: "VND" }];

describe("defaultFirst", () => {
  it("moves the default to the front", () => {
    expect(defaultFirst(list, "VND").map((c) => c.code)).toEqual(["VND", "MMK", "THB"]);
  });

  it("leaves the list alone when the default isn't in it", () => {
    expect(defaultFirst(list, "USD")).toEqual(list);
  });
});

describe("pickDefault", () => {
  it("picks the item in the default currency", () => {
    expect(pickDefault(list, "THB", (c) => c.code)).toEqual({ code: "THB" });
  });

  it("falls back to the first item", () => {
    expect(pickDefault(list, "USD", (c) => c.code)).toEqual({ code: "MMK" });
    expect(pickDefault([], "VND", (c: { code: string }) => c.code)).toBeUndefined();
  });
});
