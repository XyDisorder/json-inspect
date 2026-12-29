import { formatPrimitive, groupMembers, type JsonNode } from "@/lib/jsonDocument";

export type TreeNode = {
  key: string;
  path: string;
  type: "object" | "array" | "primitive";
  /** JSON text of a primitive; numbers keep every digit. */
  text?: string;
  children: TreeNode[];
};

/** Like JSON.parse, shows only the last value of a repeated key. */
export const buildTree = (node: JsonNode, path = "root", key = "root"): TreeNode => {
  if (node.kind === "array") {
    return {
      key,
      path,
      type: "array",
      children: node.items.map((item, index) => buildTree(item, `${path}.${index}`, String(index))),
    };
  }

  if (node.kind === "object") {
    return {
      key,
      path,
      type: "object",
      children: Array.from(groupMembers(node)).flatMap(([childKey, nodes]) =>
        nodes.slice(-1).map((child) => buildTree(child, `${path}.${childKey}`, childKey)),
      ),
    };
  }

  return { key, path, type: "primitive", text: formatPrimitive(node), children: [] };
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
