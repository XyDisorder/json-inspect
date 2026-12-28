import { useMemo } from "react";
import type { JsonDiff } from "@/lib/jsonCompare";
import { buildPathToLineMap } from "@/lib/jsonPathToLine";
import type { JsonValue } from "@/lib/treeBuilder";

type LineSegment = {
  text: string;
  highlight: boolean;
  type: JsonDiff["type"] | null;
  isLastLine: boolean;
};

/**
 * Gives the diff type of each line to highlight on one side. When several diffs share a line,
 * the deepest path wins, then "modified".
 */
export const getLineDiffTypes = (
  text: string,
  diffs: JsonDiff[],
  isLeft: boolean,
  jsonValue: JsonValue | undefined,
): Map<number, JsonDiff["type"]> => {
  const best = new Map<number, { type: JsonDiff["type"]; depth: number }>();
  const pathToLines = buildPathToLineMap(text, jsonValue);
  const sideType = isLeft ? "removed" : "added";

  diffs.forEach(({ path, type }) => {
    if (type !== sideType && type !== "modified") return;
    const depth = path.split(".").length;

    pathToLines.get(path)?.forEach((lineIndex) => {
      const current = best.get(lineIndex);
      if (!current || depth > current.depth || (depth === current.depth && type === "modified")) {
        best.set(lineIndex, { type, depth });
      }
    });
  });

  return new Map(Array.from(best, ([lineIndex, { type }]) => [lineIndex, type]));
};

export const useJsonCompareHighlight = (
  text: string,
  diffs: JsonDiff[],
  isLeft: boolean,
  jsonValue: JsonValue | undefined,
) => {
  const highlightLines = useMemo(
    () => getLineDiffTypes(text, diffs, isLeft, jsonValue),
    [text, diffs, isLeft, jsonValue],
  );

  const segments = useMemo((): LineSegment[] => {
    if (!text) return [];
    const lines = text.split("\n");
    return lines.map((line, index) => ({
      text: line,
      highlight: highlightLines.has(index),
      type: highlightLines.get(index) ?? null,
      isLastLine: index === lines.length - 1,
    }));
  }, [text, highlightLines]);

  return { highlightLines, segments };
};

export type { LineSegment };
