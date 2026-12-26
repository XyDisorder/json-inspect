import { describe, expect, it } from "vitest";
import { findLinesForPath } from "@/lib/jsonPathToLine";
import type { JsonValue } from "@/lib/treeBuilder";

const linesFor = (value: JsonValue, path: string): number[] =>
  findLinesForPath(JSON.stringify(value, null, 2), path, value);

describe("findLinesForPath", () => {
  it("returns the zero-based line of a key", () => {
    expect(linesFor({ a: 1, b: 2 }, "b")).toEqual([2]);
    expect(linesFor({ user: { city: "Paris" } }, "user.city")).toEqual([2]);
  });

  it("finds string items of an array", () => {
    expect(linesFor({ tags: ["x", "y"] }, "tags.1")).toEqual([3]);
  });

  it("returns nothing for an unknown path", () => {
    expect(linesFor({ a: 1 }, "missing")).toEqual([]);
  });

  // Known defects: fix one, then turn its it.fails into it.
  it.fails("finds number items of an array", () => {
    expect(linesFor({ list: [10, 20] }, "list.1")).toEqual([3]);
  });

  it.fails("finds keys of objects inside an array", () => {
    expect(linesFor({ items: [{ id: 1 }] }, "items.0.id")).toEqual([3]);
  });
});
