import { describe, expect, it } from "vitest";
import { listDuplicateKeys, scanJsonText } from "@/lib/jsonTextScan";

const located = (text: string) => scanJsonText(text).map(({ path, lineIndex }) => [path, lineIndex]);

describe("scanJsonText", () => {
  it("lists every value with its path and line", () => {
    expect(located(JSON.stringify({ a: [1, { b: null }], c: {} }, null, 2))).toEqual([
      ["root", 0],
      ["a", 1],
      ["a.0", 2],
      ["a.1", 3],
      ["a.1.b", 4],
      ["c", 7],
    ]);
  });

  it("does not depend on indentation", () => {
    expect(located('{"a":{"b":1},"c":[true,\n"x"]}')).toEqual([
      ["root", 0],
      ["a", 0],
      ["a.b", 0],
      ["c", 0],
      ["c.0", 0],
      ["c.1", 1],
    ]);
  });

  it("ignores JSON punctuation and escaped quotes inside strings", () => {
    const value = { 'say "hi"': '{"x": [1, 2]}', "a\\": "b\\", "": "empty" };
    expect(scanJsonText(JSON.stringify(value)).slice(1)).toEqual(
      Object.entries(value).map(([path, text]) => ({
        path,
        lineIndex: 0,
        value: JSON.stringify(text),
        kind: "key",
      })),
    );
  });

  it("keeps duplicate keys", () => {
    expect(located('{"id":1,\n"id":2}')).toEqual([["root", 0], ["id", 0], ["id", 1]]);
  });

  it("tells a repeated key from the same path written differently", () => {
    expect(listDuplicateKeys('{"a":{"id":1,"id":1,"id":1},"b":1,"b":2}')).toEqual(["a.id", "b"]);
    expect(listDuplicateKeys('{"a.b":1,"a":{"b":1}}')).toEqual([]);
    expect(listDuplicateKeys('[{"id":1},{"id":1}]')).toEqual([]);
  });

  it("survives incomplete text", () => {
    expect(scanJsonText("")).toEqual([]);
    expect(() => ['{"a', "]}", '{"a":}', "{,}", "{{", "{[1"].forEach(scanJsonText)).not.toThrow();
  });
});
