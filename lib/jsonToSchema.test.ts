import { describe, expect, it } from "vitest";
import { jsonToSchema } from "@/lib/jsonToSchema";

describe("jsonToSchema", () => {
  it("names every JSON type", () => {
    expect(jsonToSchema({ s: "x", n: 1, b: false, z: null, o: {}, a: [] })).toEqual({
      type: "object",
      children: [
        { key: "s", type: "string" },
        { key: "n", type: "number" },
        { key: "b", type: "boolean" },
        { key: "z", type: "null" },
        { key: "o", type: "object", children: [] },
        { key: "a", type: "array", children: [] },
      ],
    });
  });

  it("describes each array item under its index", () => {
    expect(jsonToSchema([1, "x"])).toEqual({
      type: "array",
      children: [
        { key: "0", type: "number" },
        { key: "1", type: "string" },
      ],
    });
  });
});
