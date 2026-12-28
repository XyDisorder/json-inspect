import { describe, expect, it } from "vitest";
import { compareJsonDocuments, compareJsonText, listJsonDifferences } from "@/lib/jsonCompareText";
import type { JsonValue } from "@/lib/jsonValue";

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

describe("compareJsonDocuments", () => {
  const compare = (left: string, right: string) =>
    compareJsonDocuments(JSON.parse(left), JSON.parse(right), left, right);

  it("reports nothing while a side has no JSON, but compares null", () => {
    expect(compareJsonDocuments(undefined, 1, "", "1")).toEqual([]);
    expect(compare("null", "0").map((diff) => diff.type)).toEqual(["modified"]);
  });

  it("reports a duplicate key even when its final value is unchanged", () => {
    expect(compare('{"id":1}', '{"id":2,"id":1}')).toMatchObject([{ path: "id", type: "added" }]);
    expect(compare('{"a":{"id":1,"id":1}}', '{"a":{"id":1}}')).toMatchObject([
      { path: "a.id", type: "removed" },
    ]);
  });

  it("reports nothing new when both sides have the same duplicate", () => {
    expect(compare('{"id":1,"id":1}', '{"id":1,"id":1}').map((diff) => diff.type)).toEqual(["unchanged"]);
  });

  it("reports each path once, with the value comparison first", () => {
    const diffs = compare('{"a": 1, "b": 1}', '{"a": 2}');
    expect(diffs.filter((diff) => diff.path === "a").map((diff) => diff.type)).toEqual(["modified"]);
    expect(diffs.filter((diff) => diff.path === "b").map((diff) => diff.type)).toEqual(["removed"]);
  });
});

describe("listJsonDifferences", () => {
  const list = (left: string, right: string) =>
    listJsonDifferences(JSON.parse(left), JSON.parse(right), left, right);

  it("lists a duplicate key with all its values, even when the last one is unchanged", () => {
    expect(list('{"id":1}', '{"id":2,"id":1}')).toEqual([
      { path: "id", type: "added", leftValue: 1, rightValue: 1, duplicates: { left: ["1"], right: ["2", "1"] } },
    ]);
  });

  it("keeps the type of a value that also changed", () => {
    expect(list('{"id":1}', '{"id":2,"id":3}')).toMatchObject([{ type: "modified", duplicates: { right: ["2", "3"] } }]);
    expect(list("{}", '{"id":2,"id":3}')).toMatchObject([{ type: "added", duplicates: { left: [] } }]);
  });

  it("lists duplicates whose earlier values differ, but not identical ones", () => {
    expect(list('{"id":1,"id":3}', '{"id":2,"id":3}')).toMatchObject([{ type: "modified" }]);
    expect(list('{"id":1,"id":3}', '{"id":1,"id":3}')).toEqual([
      { path: "id", type: "unchanged", leftValue: 3, rightValue: 3 },
    ]);
  });

  it("lists a repeated object once, not each key inside it", () => {
    const diffs = list('{"u":{"a":1}}', '{"u":{"a":1},"u":{"a":1}}');
    expect(diffs.filter((diff) => diff.duplicates)).toEqual([
      { path: "u", type: "added", duplicates: { left: ["{…}"], right: ["{…}", "{…}"] } },
    ]);
  });

  it("changes nothing without duplicates and lists nothing without JSON", () => {
    expect(list('{"user":{"city":"Paris"}}', "{}").map((diff) => diff.path)).toEqual(["user"]);
    expect(listJsonDifferences(undefined, 1, "", "1")).toEqual([]);
  });
});
