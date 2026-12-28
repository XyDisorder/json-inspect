import { describe, expect, it } from "vitest";
import { compareJson } from "@/lib/jsonCompare";
import type { JsonValue } from "@/lib/treeBuilder";
import { getLineDiffTypes } from "@/lib/useJsonCompareHighlight";

const highlight = (left: JsonValue, right: JsonValue) => {
  const diffs = compareJson(left, right);
  const side = (value: JsonValue, isLeft: boolean) =>
    Array.from(getLineDiffTypes(JSON.stringify(value, null, 2), diffs, isLeft, value));
  return { left: side(left, true), right: side(right, false) };
};

describe("getLineDiffTypes", () => {
  it("highlights a changed field of an object in an array on both sides", () => {
    expect(highlight({ items: [{ id: 1 }] }, { items: [{ id: 2 }] })).toEqual({
      left: [[3, "modified"]],
      right: [[3, "modified"]],
    });
  });

  it("highlights an added array item on the right only", () => {
    expect(highlight([1], [1, 2])).toEqual({ left: [], right: [[2, "added"]] });
  });

  it.each([[null, 0], [false, ""], [0, 1]])("highlights the root when %j becomes %j", (left, right) => {
    expect(highlight(left, right)).toEqual({ left: [[0, "modified"]], right: [[0, "modified"]] });
  });

  it("highlights nothing when the text is not valid JSON", () => {
    expect(getLineDiffTypes("{", [{ path: "root", type: "modified" }], true, undefined).size).toBe(0);
  });

  it("does not mistake a top-level key named root for the document root", () => {
    expect(highlight({ root: 1 }, { root: 2 }).left).toEqual([[1, "modified"]]);
  });

  it("gives a shared line to the deepest path, then to modified", () => {
    const text = '{"a":{"b":1}}';
    const value = { a: { b: 1 } };
    const typeOf = (...diffs: Parameters<typeof getLineDiffTypes>[1]) =>
      getLineDiffTypes(text, diffs, true, value).get(0);

    expect(typeOf({ path: "a.b", type: "removed" }, { path: "a", type: "modified" })).toBe("removed");
    expect(getLineDiffTypes('{"a":1,"b":2}', [
      { path: "a", type: "modified" },
      { path: "b", type: "removed" },
    ], true, { a: 1, b: 2 }).get(0)).toBe("modified");
  });

  it("reads a large document once, not once per difference", () => {
    const rows = (offset: number) => Array.from({ length: 5000 }, (_, id) => ({ id: id + offset }));
    expect(highlight(rows(0), rows(1)).left).toHaveLength(5000);
  });
});
