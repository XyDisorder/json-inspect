export type JsonTextEntry = {
  /** Same convention as JsonDiff paths: `items.0.id`, no `root.` prefix under an object root. */
  path: string;
  /** Zero-based line of the key, or of the value for array items and the root. */
  lineIndex: number;
  /** Raw text of a primitive, or the opening bracket of a container. */
  value: string;
  kind: "root" | "key" | "item";
  /** Set when the same object already has this key. */
  repeated?: true;
};

type ObjectKey = Pick<JsonTextEntry, "path" | "lineIndex" | "repeated">;

type Frame =
  | { kind: "array"; path: string; index: number }
  | { kind: "object"; path: string; keys: Set<string>; key: ObjectKey | null };

const TOKENS = /\n|"[^"\\]*(?:\\.[^"\\]*)*"|[{}[\],:]|[^\s{}[\],:"]+/g;

const decodeKey = (token: string): string => {
  try {
    return JSON.parse(token) as string;
  } catch {
    return token.slice(1, -1);
  }
};

/**
 * Lists every value of a JSON text with its path and line. Reads the text itself, so duplicate
 * keys are kept (JSON.parse drops them) and indentation does not matter.
 */
export const scanJsonText = (text: string): JsonTextEntry[] => {
  const entries: JsonTextEntry[] = [];
  const stack: Frame[] = [];
  let lineIndex = 0;

  const addValue = (value: string): string => {
    const frame = stack[stack.length - 1];
    let entry: JsonTextEntry;
    if (!frame) {
      entry = { path: "root", lineIndex, value, kind: "root" };
    } else if (frame.kind === "array") {
      entry = { path: `${frame.path}.${frame.index}`, lineIndex, value, kind: "item" };
    } else {
      entry = { ...(frame.key ?? { path: frame.path, lineIndex }), value, kind: "key" };
    }
    entries.push(entry);
    return entry.path;
  };

  for (const [token] of text.matchAll(TOKENS)) {
    const frame = stack[stack.length - 1];

    if (token === "\n") {
      lineIndex += 1;
    } else if (token === "{") {
      stack.push({ kind: "object", path: addValue(token), keys: new Set(), key: null });
    } else if (token === "[") {
      stack.push({ kind: "array", path: addValue(token), index: 0 });
    } else if (token === "}" || token === "]") {
      stack.pop();
    } else if (token === ",") {
      if (frame?.kind === "array") frame.index += 1;
      if (frame?.kind === "object") frame.key = null;
    } else if (token !== ":") {
      if (frame?.kind === "object" && !frame.key) {
        const key = decodeKey(token);
        frame.key = {
          path: frame.path === "root" ? key : `${frame.path}.${key}`,
          lineIndex,
          ...(frame.keys.has(key) && { repeated: true }),
        };
        frame.keys.add(key);
      } else {
        addValue(token);
      }
    }
  }

  return entries;
};

/** Paths of the keys an object repeats: parsing the text and writing it back would drop a value. */
export const listDuplicateKeys = (text: string): string[] =>
  Array.from(new Set(scanJsonText(text).flatMap(({ path, repeated }) => (repeated ? [path] : []))));
