import { describe, expect, it } from "vitest";
import { formatJson, listDuplicateKeys, readJsonDocument, type JsonNode } from "@/lib/jsonDocument";

const located = (text: string) => {
  const lines: Array<[string, number, number]> = [];
  const visit = (node: JsonNode) => {
    lines.push([node.path, node.firstLine, node.lastLine]);
    if (node.kind === "array") node.items.forEach(visit);
    if (node.kind === "object") node.members.forEach((member) => visit(member.node));
  };
  visit(readJsonDocument(text));
  return lines;
};

const format = (text: string) => formatJson(readJsonDocument(text));

describe("readJsonDocument", () => {
  it("gives every value its path and lines", () => {
    expect(located(JSON.stringify({ a: [1, { b: null }], c: {} }, null, 2))).toEqual([
      ["root", 0, 8],
      ["a", 1, 6],
      ["a.0", 2, 2],
      ["a.1", 3, 5],
      ["a.1.b", 4, 4],
      ["c", 7, 7],
    ]);
  });

  it("does not depend on indentation", () => {
    expect(located('\n{"a":{"b":1},"c":[true,\n"x"]}')).toEqual([
      ["root", 1, 2],
      ["a", 1, 1],
      ["a.b", 1, 1],
      ["c", 1, 2],
      ["c.0", 1, 1],
      ["c.1", 2, 2],
    ]);
  });

  it("starts a value at its key, even when the value is on the next line", () => {
    expect(located('{"a":\n1}')).toEqual([["root", 0, 1], ["a", 0, 1]]);
  });

  it("prefixes items of a root array, and keeps a key named root apart from the root", () => {
    expect(located('[{"id":1}]').map(([path]) => path)).toEqual(["root", "root.0", "root.0.id"]);
    expect(located('{"root":{"a":1}}').map(([path]) => path)).toEqual(["root", "root", "root.a"]);
  });

  it("ignores JSON punctuation and escaped quotes inside strings", () => {
    const value = { 'say "hi"': '{"x": [1, 2]}', "a\\": "b\\", "": "empty" };
    expect(JSON.parse(format(JSON.stringify(value)))).toEqual(value);
  });
});

describe("listDuplicateKeys", () => {
  it("tells a repeated key from the same path written differently", () => {
    expect(listDuplicateKeys('{"a":{"id":1,"id":1,"id":1},"b":1,"b":2}')).toEqual(["a.id", "b"]);
    expect(listDuplicateKeys('{"a.b":1,"a":{"b":1}}')).toEqual([]);
    expect(listDuplicateKeys('[{"id":1},{"id":1}]')).toEqual([]);
  });
});

describe("formatJson", () => {
  it.each([
    ["nested values", { a: [1, { b: null }], c: {}, d: [], e: "é\n\"", f: [[], {}] }],
    ["a primitive root", "x"],
    ["an empty root", {}],
  ])("lays out %s like JSON.stringify", (_name, value) => {
    expect(format(JSON.stringify(value))).toBe(JSON.stringify(value, null, 2));
  });

  it("keeps every digit of a number", () => {
    expect(format('[12345678901234567890,0.1000000000000000055,1.0,1e400]')).toBe(
      "[\n  12345678901234567890,\n  0.1000000000000000055,\n  1.0,\n  1e400\n]",
    );
  });

  it("keeps the last value of a repeated key, like JSON.parse", () => {
    const text = '{"id":1,"x":0,"id":{"b":2}}';
    expect(format(text)).toBe(JSON.stringify(JSON.parse(text), null, 2));
  });

  it("keeps the order of keys that look like numbers", () => {
    expect(format('{"b":1,"2":1,"1":1}').match(/"\w"/g)).toEqual(['"b"', '"2"', '"1"']);
  });
});
