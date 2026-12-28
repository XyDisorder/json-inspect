import { isPlainObject, type JsonPrimitive, type JsonValue } from "@/lib/jsonValue";

export type SchemaNode = {
  key?: string | undefined;
  type: "object" | "array" | "string" | "number" | "boolean" | "null";
  children?: SchemaNode[];
};

const primitiveType = (value: JsonPrimitive): SchemaNode["type"] => {
  if (value === null) return "null";
  switch (typeof value) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    default:
      return "null";
  }
};

export const jsonToSchema = (value: JsonValue, key?: string): SchemaNode => {
  if (Array.isArray(value)) {
    return {
      key,
      type: "array",
      children: value.map((item, index) => jsonToSchema(item, index.toString())),
    };
  }

  if (isPlainObject(value)) {
    return {
      key,
      type: "object",
      children: Object.entries(value).map(([childKey, childValue]) => jsonToSchema(childValue, childKey)),
    };
  }

  return { key, type: primitiveType(value) };
};
