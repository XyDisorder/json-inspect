export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export type TreeNode = {
  key: string;
  path: string;
  type: "object" | "array" | "primitive";
  value?: JsonPrimitive;
  children: TreeNode[];
};

const isPlainObject = (value: JsonValue): value is { [key: string]: JsonValue } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const buildTree = (value: JsonValue, path = "root", key = "root"): TreeNode => {

  if (Array.isArray(value)) {
    return {
      key,
      path,
      type: "array",
      children: value.map((item, index) => buildTree(item, `${path}.${index}`, String(index))),
    };
  }

  if (isPlainObject(value)) {
    return {
      key,
      path,
      type: "object",
      children: Object.entries(value).map(([childKey, childValue]) =>
        buildTree(childValue, `${path}.${childKey}`, childKey),
      ),
    };
  }

  return {
    key,
    path,
    type: "primitive",
    value: value as JsonPrimitive,
    children: [],
  };
};
