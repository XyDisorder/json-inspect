import { describe, expect, it } from "vitest";
import { jsonToSchema } from "@/lib/jsonToSchema";
import type { JsonValue } from "@/lib/jsonValue";

const schemaOf = (value: JsonValue) => {
  const { $schema, ...schema } = jsonToSchema(value);
  expect($schema).toBe("https://json-schema.org/draft/2020-12/schema");
  return schema;
};

describe("jsonToSchema", () => {
  it("names every JSON type", () => {
    expect(schemaOf({ s: "x", n: 1, b: false, z: null, o: {}, a: [] })).toEqual({
      type: "object",
      properties: {
        s: { type: "string" },
        n: { type: "number" },
        b: { type: "boolean" },
        z: { type: "null" },
        o: { type: "object" },
        a: { type: "array" },
      },
      required: ["s", "n", "b", "z", "o", "a"],
    });
  });

  it("describes array items once, with keys missing from some as not required", () => {
    expect(schemaOf([{ id: 1, name: "a" }, { id: 2 }, { id: null }])).toEqual({
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: ["null", "number"] }, name: { type: "string" } },
        required: ["id"],
      },
    });
  });

  it("lists the types of mixed items and merges nested arrays", () => {
    expect(schemaOf([1, "x", [true], [null]])).toEqual({
      type: "array",
      items: { type: ["array", "number", "string"], items: { type: ["boolean", "null"] } },
    });
  });

  it("omits required when no key is always present", () => {
    expect(schemaOf([{ a: 1 }, { b: 1 }]).items).not.toHaveProperty("required");
  });

  it("keeps a key named __proto__ and accepts a primitive root", () => {
    expect(JSON.stringify(jsonToSchema(JSON.parse('{"__proto__":1}')))).toContain('"__proto__":{"type":"number"}');
    expect(schemaOf(null)).toEqual({ type: "null" });
  });
});
