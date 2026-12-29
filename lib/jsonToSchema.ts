import { isPlainObject, type JsonObject, type JsonValue } from "@/lib/jsonValue";

type JsonType = "array" | "boolean" | "null" | "number" | "object" | "string";

/** The part of JSON Schema that can be deduced from examples. */
export type JsonSchema = {
  $schema?: string;
  type: JsonType | JsonType[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
};

const typeOf = (value: JsonValue): JsonType => {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as JsonType;
};

/** Describes objects found at the same place together: a key missing from some is not required. */
const describeObjects = (objects: JsonObject[]): Pick<JsonSchema, "properties" | "required"> => {
  const samplesByKey = new Map<string, JsonValue[]>();
  objects.forEach((object) => {
    Object.entries(object).forEach(([key, value]) => {
      const samples = samplesByKey.get(key);
      if (samples) {
        samples.push(value);
      } else {
        samplesByKey.set(key, [value]);
      }
    });
  });
  if (samplesByKey.size === 0) return {};

  const entries = Array.from(samplesByKey);
  const required = entries.filter(([, samples]) => samples.length === objects.length).map(([key]) => key);
  return {
    properties: Object.fromEntries(entries.map(([key, samples]) => [key, describe(samples)])),
    ...(required.length > 0 && { required }),
  };
};

/** One schema that accepts every sample found at the same place in the JSON. */
const describe = (samples: JsonValue[]): JsonSchema => {
  const types = Array.from(new Set(samples.map(typeOf))).sort();
  const [firstType] = types;
  const objects = samples.filter(isPlainObject);
  const items = samples.filter(Array.isArray).flat() as JsonValue[];

  return {
    type: types.length === 1 && firstType ? firstType : types,
    ...(objects.length > 0 && describeObjects(objects)),
    ...(items.length > 0 && { items: describe(items) }),
  };
};

/** JSON Schema (draft 2020-12) deduced from one document. */
export const jsonToSchema = (value: JsonValue): JsonSchema => ({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  ...describe([value]),
});
