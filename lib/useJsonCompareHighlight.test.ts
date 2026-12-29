import { describe, expect, it } from "vitest";
import { compareJson } from "@/lib/jsonCompare";
import type { JsonValue } from "@/lib/jsonValue";
import { getLineDiffTypes } from "@/lib/useJsonCompareHighlight";

const highlightTexts = (left: string, right: string) => {
  const diffs = compareJson(left, right);
  const side = (isLeft: boolean) => Array.from(getLineDiffTypes(diffs, isLeft)).sort(([a], [b]) => a - b);
  return { left: side(true), right: side(false) };
};

const highlight = (left: JsonValue, right: JsonValue) =>
  highlightTexts(JSON.stringify(left, null, 2), JSON.stringify(right, null, 2));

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

  it("highlights every line of an added object, and nothing after an insertion", () => {
    expect(highlight([{ id: 1 }], [{ id: 0 }, { id: 1 }])).toEqual({
      left: [],
      right: [[1, "added"], [2, "added"], [3, "added"]],
    });
  });

  it("uses the lines of each side when an item moved down", () => {
    expect(highlight([{ id: 1, v: 1 }], [{ id: 0 }, { id: 1, v: 2 }]).left).toEqual([[3, "modified"]]);
    expect(highlight([{ id: 1, v: 1 }], [{ id: 0 }, { id: 1, v: 2 }]).right).toContainEqual([6, "modified"]);
  });

  it("highlights every copy of a duplicate key", () => {
    expect(highlightTexts('{"id":1}', '{\n"id":2,\n"x":0,\n"id":1}').right.map(([line]) => line)).toEqual([1, 2, 3]);
  });

  it.each([[null, 0], [false, ""], [0, 1]])("highlights the root when %j becomes %j", (left, right) => {
    expect(highlight(left, right)).toEqual({ left: [[0, "modified"]], right: [[0, "modified"]] });
  });

  it("does not mistake a top-level key named root for the document root", () => {
    expect(highlight({ root: 1 }, { root: 2 }).left).toEqual([[1, "modified"]]);
  });

  it("gives a shared line to the deepest path, then to modified", () => {
    const line = (path: string, type: "removed" | "modified") => ({
      path,
      type,
      left: { path, text: "", lines: [{ first: 0, last: 0 }] },
    });
    expect(getLineDiffTypes([line("a.b", "removed"), line("a", "modified")], true).get(0)).toBe("removed");
    expect(getLineDiffTypes([line("a", "modified"), line("b", "removed")], true).get(0)).toBe("modified");
  });

  it("handles a large document where every item changed", () => {
    const rows = (offset: number) => Array.from({ length: 5000 }, (_, id) => ({ id: id + offset }));
    expect(highlight(rows(0), rows(10_000)).left).toHaveLength(5000);
    expect(highlight(rows(0), rows(1)).left).toHaveLength(3);
  });
});
