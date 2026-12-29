import { useMemo } from "react";
import type { JsonDiff } from "@/lib/jsonCompare";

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
export const getLineDiffTypes = (diffs: JsonDiff[], isLeft: boolean): Map<number, JsonDiff["type"]> => {
  const best = new Map<number, { type: JsonDiff["type"]; depth: number }>();
  const sideType = isLeft ? "removed" : "added";

  diffs.forEach(({ type, left, right }) => {
    const side = isLeft ? left : right;
    if (!side || (type !== sideType && type !== "modified")) return;
    const depth = side.path.split(".").length;

    side.lines.forEach(({ first, last }) => {
      for (let line = first; line <= last; line += 1) {
        const current = best.get(line);
        if (!current || depth > current.depth || (depth === current.depth && type === "modified")) {
          best.set(line, { type, depth });
        }
      }
    });
  });

  return new Map(Array.from(best, ([line, { type }]) => [line, type]));
};

export const useJsonCompareHighlight = (
  text: string,
  diffs: JsonDiff[],
  isLeft: boolean,
) => {
  const highlightLines = useMemo(() => getLineDiffTypes(diffs, isLeft), [diffs, isLeft]);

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
