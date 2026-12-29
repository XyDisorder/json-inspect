import { describe, expect, it } from "vitest";
import { readJsonDocument } from "@/lib/jsonDocument";
import type { JsonValue } from "@/lib/jsonValue";
import { buildTree as buildTreeFromNode, listPathsToExpand } from "@/lib/treeBuilder";

const buildTree = (value: JsonValue) => buildTreeFromNode(readJsonDocument(JSON.stringify(value)));

describe("buildTree", () => {
  it("builds nested nodes with dot paths, array indexes included", () => {
    expect(buildTree({ items: [{ id: 1 }] })).toEqual({
      key: "root",
      path: "root",
      type: "object",
      children: [
        {
          key: "items",
          path: "root.items",
          type: "array",
          children: [
            {
              key: "0",
              path: "root.items.0",
              type: "object",
              children: [
                { key: "id", path: "root.items.0.id", type: "primitive", text: "1", children: [] },
              ],
            },
          ],
        },
      ],
    });
  });

  it.each([["text"], [0], [false], [null]])("keeps the primitive root %j", (value) => {
    expect(buildTree(value)).toEqual({
      key: "root",
      path: "root",
      type: "primitive",
      text: JSON.stringify(value),
      children: [],
    });
  });

  it("shows every digit of a number and the last value of a repeated key", () => {
    const tree = buildTreeFromNode(readJsonDocument('{"id":1,"id":12345678901234567890}'));
    expect(tree.children.map(({ text }) => text)).toEqual(["12345678901234567890"]);
  });

  it("treats empty containers as nodes without children", () => {
    expect(buildTree({})).toMatchObject({ type: "object", children: [] });
    expect(buildTree([])).toMatchObject({ type: "array", children: [] });
  });

  it("keeps the full key when it contains a dot", () => {
    expect(buildTree({ "a.b": 1 }).children[0]?.key).toBe("a.b");
  });

  it("keeps keys that are empty or named root", () => {
    expect(buildTree({ "": 1, root: 2 }).children.map(({ key, path }) => [key, path])).toEqual([
      ["", "root."],
      ["root", "root.root"],
    ]);
  });
});

describe("listPathsToExpand", () => {
  it("opens every node that has children", () => {
    expect(listPathsToExpand(buildTree({ a: { b: [1] }, c: {}, d: 1 }), 100)).toEqual({
      paths: ["root", "root.a", "root.a.b"],
      isComplete: true,
    });
  });

  it("opens the first levels and skips what would exceed the limit", () => {
    const tree = buildTree({ big: Array.from({ length: 50 }, () => 0), small: [1] });
    expect(listPathsToExpand(tree, 10)).toEqual({ paths: ["root", "root.small"], isComplete: false });
  });
});
