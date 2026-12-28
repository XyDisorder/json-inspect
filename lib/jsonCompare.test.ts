import { describe, expect, it } from "vitest";
import { compareJson } from "@/lib/jsonCompare";

describe("compareJson", () => {
  it("reports added, removed, modified and unchanged values", () => {
    expect(compareJson({ same: 1, changed: 1, gone: 1 }, { same: 1, changed: 2, fresh: 1 })).toEqual([
      { path: "same", type: "unchanged", leftValue: 1, rightValue: 1 },
      { path: "changed", type: "modified", leftValue: 1, rightValue: 2 },
      { path: "gone", type: "removed", leftValue: 1 },
      { path: "fresh", type: "added", rightValue: 1 },
    ]);
  });

  it("compares nested values and array items by position", () => {
    expect(compareJson({ items: [{ id: 1 }] }, { items: [{ id: 9 }, { id: 2 }] })).toEqual([
      { path: "items.0.id", type: "modified", leftValue: 1, rightValue: 9 },
      { path: "items.1", type: "added", rightValue: { id: 2 } },
    ]);
  });

  it("ignores key order", () => {
    const diffs = compareJson({ a: 1, b: 2 }, { b: 2, a: 1 });
    expect(diffs.every((diff) => diff.type === "unchanged")).toBe(true);
  });

  it("tells null apart from a missing key", () => {
    expect(compareJson({ a: null }, {})).toEqual([{ path: "a", type: "removed", leftValue: null }]);
    expect(compareJson({ a: null }, { a: null })).toEqual([
      { path: "a", type: "unchanged", leftValue: null, rightValue: null },
    ]);
  });

  it.each([
    ["an object and an array", {}, []],
    ["a number and a numeric string", 1, "1"],
    ["null and an object", null, {}],
  ])("reports a change of type between %s", (_name, left, right) => {
    expect(compareJson({ v: left }, { v: right })).toEqual([
      { path: "v", type: "modified", leftValue: left, rightValue: right },
    ]);
  });

  it("keeps the root prefix when the root is an array or a primitive", () => {
    expect(compareJson([1], [2])[0]?.path).toBe("root.0");
    expect(compareJson(1, 2)[0]?.path).toBe("root");
  });
});
