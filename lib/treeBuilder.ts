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

/**
 * Paths to open so that the tree shows as much as possible, level by level, without exceeding
 * `maxNodes` visible nodes: drawing every node of a large document would freeze the page.
 */
export const listPathsToExpand = (tree: TreeNode, maxNodes: number): { paths: string[]; isComplete: boolean } => {
  const paths: string[] = [];
  const queue = [tree];
  let visible = 1;
  let isComplete = true;

  for (const node of queue) {
    if (node.children.length === 0) continue;
    if (visible + node.children.length > maxNodes) {
      isComplete = false;
      continue;
    }
    visible += node.children.length;
    paths.push(node.path);
    for (const child of node.children) queue.push(child);
  }

  return { paths, isComplete };
};
