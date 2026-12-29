import { describe, expect, it } from "vitest";
import { compareJson } from "@/lib/jsonCompare";
import type { JsonValue } from "@/lib/jsonValue";

/** [type, path, left text, right text] for each difference. */
const compareTexts = (left: string, right: string) =>
  compareJson(left, right).map((diff) => [diff.type, diff.path, diff.left?.text, diff.right?.text]);

const compare = (left: JsonValue, right: JsonValue) => compareTexts(JSON.stringify(left), JSON.stringify(right));

const changes = (left: JsonValue, right: JsonValue) => compare(left, right).filter(([type]) => type !== "unchanged");

describe("compareJson", () => {
  it("reports added, removed, modified and unchanged values", () => {
    expect(compare({ same: 1, changed: 1, gone: 1 }, { same: 1, changed: 2, fresh: 1 })).toEqual([
      ["unchanged", "same", "1", "1"],
      ["modified", "changed", "1", "2"],
      ["removed", "gone", "1", undefined],
      ["added", "fresh", undefined, "1"],
    ]);
  });

  it("compares nested values, and items that do not match by position", () => {
    expect(compare({ items: [{ id: 1 }] }, { items: [{ id: 9 }, { id: 2 }] })).toEqual([
      ["modified", "items.0.id", "1", "9"],
      ["added", "items.1", undefined, '{\n  "id": 2\n}'],
    ]);
  });

  it("ignores key order", () => {
    expect(changes({ a: 1, b: 2 }, { b: 2, a: 1 })).toEqual([]);
    expect(changes([{ a: 1, b: 2 }], [{ b: 2, a: 1 }])).toEqual([]);
  });

  it("tells null apart from a missing key", () => {
    expect(compare({ a: null }, {})).toEqual([["removed", "a", "null", undefined]]);
    expect(compare({ a: null }, { a: null })).toEqual([["unchanged", "a", "null", "null"]]);
  });

  it.each([
    ["an object and an array", {}, []],
    ["a number and a numeric string", 1, "1"],
    ["null and an object", null, {}],
  ])("reports a change of type between %s", (_name, left, right) => {
    expect(compare({ v: left }, { v: right })).toEqual([
      ["modified", "v", JSON.stringify(left), JSON.stringify(right)],
    ]);
  });

  it("keeps the root prefix when the root is an array or a primitive", () => {
    expect(compare([1], [2])[0]?.[1]).toBe("root.0");
    expect(compare(1, 2)[0]?.[1]).toBe("root");
    expect(compare(null, 0)[0]?.[0]).toBe("modified");
  });
});

describe("compareJson on arrays", () => {
  it("reports an inserted or removed item once, wherever it is", () => {
    expect(changes([1, 2, 3, 4], [0, 1, 2, 3, 4])).toEqual([["added", "root.0", undefined, "0"]]);
    expect(changes([1, 2, 3], [1, 3])).toEqual([["removed", "root.1", "2", undefined]]);
  });

  it("follows an object by its id when it changed and moved down", () => {
    const [added, modified, ...others] = compareJson(
      '[{"id":1,"v":1},{"id":2,"v":1}]',
      '[{"id":7,"v":1},{"id":1,"v":2},{"id":2,"v":1}]',
    ).filter((diff) => diff.type !== "unchanged");
    expect(added).toMatchObject({ type: "added", path: "root.0" });
    expect(modified).toMatchObject({ type: "modified", left: { path: "root.0.v" }, right: { path: "root.1.v" } });
    expect(others).toEqual([]);
  });

  it("aligns nested arrays", () => {
    expect(changes({ a: [[1, 2], [3]] }, { a: [[9], [1, 2], [3, 4]] })).toEqual([
      ["added", "a.0", undefined, "[\n  9\n]"],
      ["added", "a.2.1", undefined, "4"],
    ]);
  });
});

describe("compareJson on numbers", () => {
  it("sees a difference that rounding hides", () => {
    expect(compareTexts('{"id":12345678901234567890}', '{"id":12345678901234567891}')).toEqual([
      ["modified", "id", "12345678901234567890", "12345678901234567891"],
    ]);
  });

  it.each([["1", "1.0"], ["100", "1e2"], ["0.5", "5E-1"], ["0", "-0.0"], ["1200", "12e+2"], ["10", "1e1"]])(
    "treats %s and %s as the same number",
    (left, right) => {
      expect(compareTexts(left, right)[0]?.[0]).toBe("unchanged");
    },
  );

  it.each([["1", "10"], ["1", "-1"], ["0.1", "0.01"], ["1e400", "1e401"]])("tells %s from %s", (left, right) => {
    expect(compareTexts(left, right)[0]?.[0]).toBe("modified");
  });
});

describe("compareJson on duplicate keys", () => {
  const duplicates = (left: string, right: string) =>
    compareJson(left, right).flatMap((diff) =>
      diff.isDuplicateKey ? [[diff.type, diff.path, diff.left?.text, diff.right?.text]] : [],
    );

  it("lists a duplicate key with all its values, even when the last one is unchanged", () => {
    expect(duplicates('{"id":1}', '{"id":2,"id":1}')).toEqual([["added", "id", "1", "2\n1"]]);
    expect(duplicates('{"a":{"id":1,"id":1}}', '{"a":{"id":1}}')).toEqual([["removed", "a.id", "1\n1", "1"]]);
    expect(duplicates('[{"id":1}]', '[{"id":1,"id":2}]')).toEqual([["modified", "root.0.id", "1", "1\n2"]]);
  });

  it("keeps the type of a value that also changed", () => {
    expect(duplicates('{"id":1}', '{"id":2,"id":3}')).toEqual([["modified", "id", "1", "2\n3"]]);
    expect(duplicates("{}", '{"id":2,"id":3}')).toEqual([["added", "id", undefined, "2\n3"]]);
  });

  it("lists duplicates whose earlier values differ, but not identical ones", () => {
    expect(duplicates('{"id":1,"id":3}', '{"id":2,"id":3}')).toEqual([["modified", "id", "1\n3", "2\n3"]]);
    expect(compareTexts('{"id":1,"id":3}', '{"id":1,"id":3}')).toEqual([["unchanged", "id", "3", "3"]]);
  });

  it("lists a repeated object once, and sees a change in an earlier copy", () => {
    expect(duplicates('{"u":{"a":1}}', '{"u":{"a":1},"u":{"a":1}}').map(([type, path]) => [type, path])).toEqual([
      ["added", "u"],
    ]);
    expect(duplicates('{"u":{"a":1},"u":{}}', '{"u":{"a":2},"u":{}}').map(([type]) => type)).toEqual(["modified"]);
  });

  it("does not mistake a key with a dot for a duplicate", () => {
    expect(duplicates('{"a.b":1}', '{"a.b":1,"a":{"b":1}}')).toEqual([]);
  });
});
