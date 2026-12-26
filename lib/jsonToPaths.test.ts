import { describe, expect, it } from "vitest";
import { jsonToPaths } from "@/lib/jsonToPaths";

describe("jsonToPaths", () => {
  it("lists leaf paths only, in document order", () => {
    expect(jsonToPaths({ user: { city: "Paris", age: null }, tags: ["a", "b"] })).toEqual([
      "root.user.city",
      "root.user.age",
      "root.tags.0",
      "root.tags.1",
    ]);
  });

  it("lists empty containers as leaves", () => {
    expect(jsonToPaths({ list: [], map: {} })).toEqual(["root.list", "root.map"]);
  });

  it("returns only the root for a primitive", () => {
    expect(jsonToPaths(42)).toEqual(["root"]);
  });
});
