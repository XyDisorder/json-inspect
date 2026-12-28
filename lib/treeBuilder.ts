import { isPlainObject, type JsonPrimitive, type JsonValue } from "@/lib/jsonValue";

export type TreeNode = {
  key: string;
  path: string;
  type: "object" | "array" | "primitive";
  value?: JsonPrimitive;
  children: TreeNode[];
};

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
    value,
    children: [],
  };
};
