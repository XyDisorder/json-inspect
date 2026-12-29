import type { JsonPrimitive } from "@/lib/jsonValue";

type NodePosition = {
  /** `items.0.id`; a top-level key has no prefix, items of a root array start with `root.`. */
  path: string;
  /** Zero-based lines, from the key (or the value when there is no key) to the end of the value. */
  firstLine: number;
  lastLine: number;
};

export type JsonMember = { key: string; node: JsonNode };

export type JsonPrimitiveNode = NodePosition & { kind: "primitive"; raw: string; value: JsonPrimitive };
export type JsonArrayNode = NodePosition & { kind: "array"; items: JsonNode[] };
/** Members keep the order of the text and repeated keys. */
export type JsonObjectNode = NodePosition & { kind: "object"; members: JsonMember[] };

export type JsonNode = JsonPrimitiveNode | JsonArrayNode | JsonObjectNode;

const TOKENS = /\n|"[^"\\]*(?:\\.[^"\\]*)*"|[{}[\],:]|[^\s{}[\],:"]+/g;

/**
 * Reads JSON text that JSON.parse accepts, and keeps what JSON.parse loses: the digits of large
 * numbers, repeated keys, key order and lines.
 */
export const readJsonDocument = (validText: string): JsonNode => {
  const tokens = validText.matchAll(TOKENS);
  let line = 0;

  const next = (): string => {
    for (let result = tokens.next(); !result.done; result = tokens.next()) {
      const [token] = result.value;
      if (token !== "\n") return token;
      line += 1;
    }
    throw new Error("Unexpected end of JSON text");
  };

  const readValue = (token: string, path: string, childPrefix: string, firstLine: number): JsonNode => {
    if (token === "[") {
      const items: JsonNode[] = [];
      for (let current = next(); current !== "]"; current = next()) {
        if (current === ",") continue;
        const itemPath = `${path}.${items.length}`;
        items.push(readValue(current, itemPath, `${itemPath}.`, line));
      }
      return { kind: "array", path, firstLine, lastLine: line, items };
    }

    if (token === "{") {
      const members: JsonMember[] = [];
      for (let current = next(); current !== "}"; current = next()) {
        if (current === ",") continue;
        const key = JSON.parse(current) as string;
        const keyLine = line;
        const memberPath = `${childPrefix}${key}`;
        next(); // the colon
        members.push({ key, node: readValue(next(), memberPath, `${memberPath}.`, keyLine) });
      }
      return { kind: "object", path, firstLine, lastLine: line, members };
    }

    return { kind: "primitive", path, firstLine, lastLine: line, raw: token, value: JSON.parse(token) as JsonPrimitive };
  };

  const root = next();
  return readValue(root, "root", "", line);
};

/** Groups the values of each key, in the order the keys first appear. The last value is the one in use. */
export const groupMembers = ({ members }: JsonObjectNode): Map<string, JsonNode[]> => {
  const groups = new Map<string, JsonNode[]>();
  members.forEach(({ key, node }) => {
    const group = groups.get(key);
    if (group) {
      group.push(node);
    } else {
      groups.set(key, [node]);
    }
  });
  return groups;
};

/** Paths of the keys an object repeats. */
export const listDuplicateKeys = (validText: string): string[] => {
  const paths = new Set<string>();
  const visit = (node: JsonNode) => {
    if (node.kind === "array") node.items.forEach(visit);
    if (node.kind !== "object") return;
    groupMembers(node).forEach((nodes) => {
      const [first, second] = nodes;
      if (first && second) paths.add(first.path);
      nodes.forEach(visit);
    });
  };
  visit(readJsonDocument(validText));
  return Array.from(paths);
};

/** Text of a primitive as people should read it: numbers keep every digit they were written with. */
export const formatPrimitive = ({ raw, value }: JsonPrimitiveNode): string =>
  typeof value === "string" ? JSON.stringify(value) : raw;

/**
 * Same layout as JSON.stringify(value, null, 2), without rounding numbers. Like JSON.parse, it keeps
 * only the last value of a repeated key.
 */
export const formatJson = (node: JsonNode, indent = ""): string => {
  if (node.kind === "primitive") return formatPrimitive(node);

  const inner = `${indent}  `;
  const [open, close] = node.kind === "array" ? ["[", "]"] : ["{", "}"];
  const lines =
    node.kind === "array"
      ? node.items.map((item) => inner + formatJson(item, inner))
      : Array.from(groupMembers(node), ([key, nodes]) => {
          const value = nodes[nodes.length - 1];
          return value ? `${inner}${JSON.stringify(key)}: ${formatJson(value, inner)}` : "";
        });

  return lines.length === 0 ? open + close : `${open}\n${lines.join(",\n")}\n${indent}${close}`;
};
