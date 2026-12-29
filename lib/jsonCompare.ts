import { alignSequences } from "@/lib/alignSequences";
import {
  formatJson,
  groupMembers,
  readJsonDocument,
  type JsonArrayNode,
  type JsonNode,
  type JsonObjectNode,
  type JsonPrimitiveNode,
} from "@/lib/jsonDocument";

export type DiffType = "added" | "removed" | "modified" | "unchanged";

/** One side of a difference: every value of the key, more than one when the key is repeated. */
export type DiffSide = {
  path: string;
  text: string;
  lines: Array<{ first: number; last: number }>;
};

export type JsonDiff = {
  /** Path on the right, or on the left for a removed value. */
  path: string;
  type: DiffType;
  left?: DiffSide;
  right?: DiffSide;
  /** Set when the difference is about a repeated key. JSON.parse uses only its last value. */
  isDuplicateKey?: true;
};

/** Writes a number in one way only, without rounding: `1.0`, `1` and `10e-1` are the same. */
const normalizeNumber = (raw: string): string => {
  const [, sign = "", integer = "", fraction = "", exponent = "0"] =
    /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(raw) ?? [];
  const digits = (integer + fraction).replace(/^0+/, "");
  const significant = digits.replace(/0+$/, "");
  if (!significant) return "0";
  return `${sign}${significant}e${Number(exponent) - fraction.length + digits.length - significant.length}`;
};

const primitiveKey = ({ raw, value }: JsonPrimitiveNode): string =>
  typeof value === "number" ? normalizeNumber(raw) : JSON.stringify(value);

const lastOf = (nodes: JsonNode[]): JsonNode | undefined => nodes[nodes.length - 1];

const sideOf = (nodes: JsonNode[]): DiffSide | undefined => {
  const value = lastOf(nodes);
  return (
    value && {
      path: value.path,
      text: nodes.map((node) => formatJson(node)).join("\n"),
      lines: nodes.map(({ firstLine, lastLine }) => ({ first: firstLine, last: lastLine })),
    }
  );
};

const IDENTITY_KEYS = ["id", "_id", "uuid", "key", "name"];

/** What makes two objects of a list "the same one" although their content changed. */
const identityOf = (node: JsonNode): string | null => {
  if (node.kind !== "object") return null;
  const members = groupMembers(node);
  for (const key of IDENTITY_KEYS) {
    const value = lastOf(members.get(key) ?? []);
    if (value?.kind === "primitive" && value.value !== null) return `${key}:${primitiveKey(value)}`;
  }
  return null;
};

/** Every difference between two JSON texts, and what is unchanged. Both texts must be valid. */
export const compareJson = (leftText: string, rightText: string): JsonDiff[] => {
  const diffs: JsonDiff[] = [];
  const contentKeys = new WeakMap<JsonNode, string>();

  /** Equal for two values that have the same content, whatever the key order or number notation. */
  const contentKey = (node: JsonNode): string => {
    if (node.kind === "primitive") return primitiveKey(node);
    const known = contentKeys.get(node);
    if (known !== undefined) return known;
    const key =
      node.kind === "array"
        ? `[${node.items.map(contentKey).join(",")}]`
        : `{${Array.from(groupMembers(node), ([name, nodes]) => `${JSON.stringify(name)}:${nodes.map(contentKey).join("|")}`)
            .sort()
            .join(",")}}`;
    contentKeys.set(node, key);
    return key;
  };

  const report = (type: DiffType, leftNodes: JsonNode[], rightNodes: JsonNode[], isDuplicateKey = false) => {
    const left = sideOf(leftNodes);
    const right = sideOf(rightNodes);
    diffs.push({
      path: (right ?? left)?.path ?? "root",
      type,
      ...(left && { left }),
      ...(right && { right }),
      ...(isDuplicateKey && { isDuplicateKey }),
    });
  };

  const compareArrays = (left: JsonArrayNode, right: JsonArrayNode) => {
    alignSequences(left.items, right.items, [contentKey, identityOf]).forEach(([leftIndex, rightIndex]) => {
      const leftItem = leftIndex === null ? undefined : left.items[leftIndex];
      const rightItem = rightIndex === null ? undefined : right.items[rightIndex];
      compareValues(leftItem ? [leftItem] : [], rightItem ? [rightItem] : []);
    });
  };

  const compareObjects = (left: JsonObjectNode, right: JsonObjectNode) => {
    const leftMembers = groupMembers(left);
    const rightMembers = groupMembers(right);
    new Set([...leftMembers.keys(), ...rightMembers.keys()]).forEach((key) => {
      compareValues(leftMembers.get(key) ?? [], rightMembers.get(key) ?? []);
    });
  };

  /** Compares the values given to one key or item: usually one per side, more for a repeated key. */
  const compareValues = (leftNodes: JsonNode[], rightNodes: JsonNode[]): void => {
    const left = lastOf(leftNodes);
    const right = lastOf(rightNodes);
    const isDuplicateKey =
      (leftNodes.length > 1 || rightNodes.length > 1) &&
      (leftNodes.length !== rightNodes.length ||
        leftNodes.some((node, index) => contentKey(node) !== contentKey(rightNodes[index] ?? node)));

    if (!left || !right) {
      report(left ? "removed" : "added", leftNodes, rightNodes, isDuplicateKey);
      return;
    }

    const hasSameKind = left.kind === right.kind;
    if (!hasSameKind || (left.kind === "primitive" && contentKey(left) !== contentKey(right))) {
      report("modified", leftNodes, rightNodes, isDuplicateKey);
      return;
    }

    const extra = rightNodes.length - leftNodes.length;
    const duplicateType = extra > 0 ? "added" : extra < 0 ? "removed" : "modified";

    if (left.kind === "primitive") {
      if (isDuplicateKey) report(duplicateType, leftNodes, rightNodes, true);
      else report("unchanged", [left], [right]);
      return;
    }
    if (left.kind === "array" && right.kind === "array") compareArrays(left, right);
    if (left.kind === "object" && right.kind === "object") compareObjects(left, right);
    if (isDuplicateKey) report(duplicateType, leftNodes, rightNodes, true);
  };

  compareValues([readJsonDocument(leftText)], [readJsonDocument(rightText)]);
  return diffs;
};
