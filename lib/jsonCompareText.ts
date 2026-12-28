import { compareJson, type JsonDiff } from "@/lib/jsonCompare";
import { scanJsonText, type JsonTextEntry } from "@/lib/jsonTextScan";
import type { JsonValue } from "@/lib/jsonValue";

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
 * When both report the same path, a changed value wins over the text comparison, which wins over
 * "unchanged": a duplicate key is a difference even if its final value is the same.
 */
export const compareJsonDocuments = (
  leftJson: JsonValue | undefined,
  rightJson: JsonValue | undefined,
  leftText: string,
  rightText: string,
): JsonDiff[] => {
  if (leftJson === undefined || rightJson === undefined) return [];
  const valueDiffs = compareJson(leftJson, rightJson);
  const changedPaths = new Set(valueDiffs.filter((diff) => diff.type !== "unchanged").map((diff) => diff.path));
  const textDiffs = compareJsonText(leftText, rightText).filter((diff) => !changedPaths.has(diff.path));
  const textPaths = new Set(textDiffs.map((diff) => diff.path));
  return [...valueDiffs.filter((diff) => !textPaths.has(diff.path)), ...textDiffs];
};
