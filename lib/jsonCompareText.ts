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

const CONTAINER_TEXT: Record<string, string> = { "{": "{…}", "[": "[…]" };

const readValues = (entries: JsonTextEntry[]): string[] =>
  entries.map(({ value }) => CONTAINER_TEXT[value] ?? value);

/** Keys that a side repeats inside one object, unless both sides repeat them with the same values. */
const compareDuplicateKeys = (leftText: string, rightText: string): JsonDiff[] => {
  const left = groupKeysByPath(leftText);
  const right = groupKeysByPath(rightText);

  return Array.from(new Set([...left.keys(), ...right.keys()])).flatMap((path): JsonDiff[] => {
    const leftEntries = left.get(path) ?? [];
    const rightEntries = right.get(path) ?? [];
    if (![...leftEntries, ...rightEntries].some(({ repeated }) => repeated)) return [];

    const duplicates = { left: readValues(leftEntries), right: readValues(rightEntries) };
    if (duplicates.left.join("\n") === duplicates.right.join("\n")) return [];

    const extra = rightEntries.length - leftEntries.length;
    return [{ path, type: extra > 0 ? "added" : extra < 0 ? "removed" : "modified", duplicates }];
  });
};

/**
 * Differences to list for the reader: the value comparison, completed with duplicate keys. A changed
 * value keeps its type; an "unchanged" one takes the type of the duplicate.
 */
export const listJsonDifferences = (
  leftJson: JsonValue | undefined,
  rightJson: JsonValue | undefined,
  leftText: string,
  rightText: string,
): JsonDiff[] => {
  if (leftJson === undefined || rightJson === undefined) return [];
  const duplicatesByPath = new Map(compareDuplicateKeys(leftText, rightText).map((diff) => [diff.path, diff]));

  const valueDiffs = compareJson(leftJson, rightJson).map((diff): JsonDiff => {
    const duplicate = duplicatesByPath.get(diff.path);
    if (!duplicate) return diff;
    duplicatesByPath.delete(diff.path);
    return { ...diff, ...duplicate, type: diff.type === "unchanged" ? duplicate.type : diff.type };
  });

  // Left over: repeated keys that hold objects or arrays, which the value comparison lists by content.
  return [...valueDiffs, ...duplicatesByPath.values()];
};

/**
 * Every difference to highlight between two documents; none while either side has no JSON (undefined).
 * The listed differences win over the text comparison when both report the same path.
 */
export const compareJsonDocuments = (
  leftJson: JsonValue | undefined,
  rightJson: JsonValue | undefined,
  leftText: string,
  rightText: string,
): JsonDiff[] => {
  if (leftJson === undefined || rightJson === undefined) return [];
  const valueDiffs = listJsonDifferences(leftJson, rightJson, leftText, rightText);
  const listedPaths = new Set(valueDiffs.map((diff) => diff.path));
  return [...valueDiffs, ...compareJsonText(leftText, rightText).filter((diff) => !listedPaths.has(diff.path))];
};
