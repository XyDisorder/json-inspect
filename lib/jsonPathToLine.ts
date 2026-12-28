import { scanJsonText } from "@/lib/jsonTextScan";
import type { JsonValue } from "@/lib/jsonValue";

type PathToLineMap = Map<string, number[]>;

/**
 * Maps JSON paths to zero-based line numbers. A duplicate key has several lines.
 * `jsonValue` is undefined when the text is not valid JSON: nothing is mapped then.
 */
export const buildPathToLineMap = (
  jsonText: string,
  jsonValue: JsonValue | undefined,
): PathToLineMap => {
  const map: PathToLineMap = new Map();
  if (!jsonText || jsonValue === undefined) return map;

  const entries = scanJsonText(jsonText);

  entries.forEach(({ path, lineIndex, kind }) => {
    if (kind === "root") return;
    const lines = map.get(path);
    if (lines) {
      lines.push(lineIndex);
    } else {
      map.set(path, [lineIndex]);
    }
  });

  // A top-level key named "root" shares the root's path: the key wins.
  const root = entries.find((entry) => entry.kind === "root");
  if (root && !map.has(root.path)) map.set(root.path, [root.lineIndex]);

  return map;
};
