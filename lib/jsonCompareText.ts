import { compareJson, type JsonDiff } from "@/lib/jsonCompare";
import { scanJsonText, type JsonTextEntry } from "@/lib/jsonTextScan";
import type { JsonValue } from "@/lib/treeBuilder";

const groupKeysByPath = (text: string): Map<string, JsonTextEntry[]> => {
  const byPath = new Map<string, JsonTextEntry[]>();

  scanJsonText(text).forEach((entry) => {
    if (entry.kind !== "key") return;
    const group = byPath.get(entry.path);
    if (group) {
      group.push(entry);
    } else {
      byPath.set(entry.path, [entry]);
    }
  });

  return byPath;
};

/**
 * Reports keys that appear more often on one side, including duplicates that JSON.parse drops.
 */
export const compareJsonText = (leftText: string, rightText: string): JsonDiff[] => {
  const left = groupKeysByPath(leftText);
  const right = groupKeysByPath(rightText);

  return Array.from(new Set([...left.keys(), ...right.keys()])).flatMap((path) => {
    const leftEntries = left.get(path) ?? [];
    const rightEntries = right.get(path) ?? [];

    return [
      ...leftEntries
        .slice(rightEntries.length)
        .map((entry): JsonDiff => ({ path, type: "removed", leftValue: entry.value })),
      ...rightEntries
        .slice(leftEntries.length)
        .map((entry): JsonDiff => ({ path, type: "added", rightValue: entry.value })),
    ];
  });
};

/**
 * Every difference between two documents; none while either side has no JSON (undefined).
 * The value comparison wins over the text one when both report the same path.
 */
export const compareJsonDocuments = (
  leftJson: JsonValue | undefined,
  rightJson: JsonValue | undefined,
  leftText: string,
  rightText: string,
): JsonDiff[] => {
  if (leftJson === undefined || rightJson === undefined) return [];
  const valueDiffs = compareJson(leftJson, rightJson);
  const valuePaths = new Set(valueDiffs.map((diff) => diff.path));
  return [...valueDiffs, ...compareJsonText(leftText, rightText).filter((diff) => !valuePaths.has(diff.path))];
};
