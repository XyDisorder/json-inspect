import { describe, expect, it } from "vitest";
import { buildTree } from "@/lib/treeBuilder";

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
                { key: "id", path: "root.items.0.id", type: "primitive", value: 1, children: [] },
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
      value,
      children: [],
    });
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
