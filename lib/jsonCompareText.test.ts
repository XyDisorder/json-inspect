import { describe, expect, it } from "vitest";
import { compareJsonText } from "@/lib/jsonCompareText";
import type { JsonValue } from "@/lib/treeBuilder";

const format = (value: JsonValue): string => JSON.stringify(value, null, 2);

describe("compareJsonText", () => {
  it("finds a duplicate key, which JSON.parse hides", () => {
    const once = '{\n  "id": 1\n}';
    const twice = '{\n  "id": 1,\n  "id": 2\n}';

    expect(compareJsonText(once, twice)).toEqual([{ path: "id", type: "added", rightValue: "2" }]);
    expect(compareJsonText(twice, once)).toEqual([{ path: "id", type: "removed", leftValue: "2" }]);
  });

  it("does not report changed values, only the number of keys", () => {
    expect(compareJsonText(format({ a: 1 }), format({ a: 2 }))).toEqual([]);
  });

  it("builds nested paths from indentation", () => {
    expect(compareJsonText(format({ user: {} }), format({ user: { city: "Paris" } }))).toEqual([
      { path: "user.city", type: "added", rightValue: '"Paris"' },
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(compareJsonText("", "")).toEqual([]);
  });

  it("does not report a duplicate key when an array item is added", () => {
    const diffs = compareJsonText(
      format({ items: [{ id: 1 }] }),
      format({ items: [{ id: 1 }, { id: 2 }] }),
    );
    expect(diffs.filter((diff) => diff.path === "items.id")).toEqual([]);
  });

  it("finds a duplicate key inside an array item", () => {
    expect(compareJsonText('[{"id":1}]', '[{"id":1,"id":2}]')).toEqual([
      { path: "root.0.id", type: "added", rightValue: "2" },
    ]);
  });
});
