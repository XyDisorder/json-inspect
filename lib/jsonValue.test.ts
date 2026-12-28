import { describe, expect, it } from "vitest";
import { isPlainObject } from "@/lib/jsonValue";

describe("isPlainObject", () => {
  it("accepts objects, even empty", () => {
    expect(isPlainObject({ a: 1 })).toBe(true);
    expect(isPlainObject({})).toBe(true);
  });

  it.each([null, [], "text", 0, false])("rejects %j", (value) => {
    expect(isPlainObject(value)).toBe(false);
  });
});
