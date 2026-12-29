/** Pairs of indexes: `[left, right]`, with null for an item that exists on one side only. */
export type AlignedPair = [left: number, right: number] | [left: number, right: null] | [left: null, right: number];

type Match = [left: number, right: number];

/** Above this many comparisons, only items that appear once on each side are matched. */
const MAX_TABLE_CELLS = 1_000_000;

/** Longest common subsequence: the most matches that keep the order. */
const matchWithTable = (left: string[], right: string[], leftStart: number, rightStart: number): Match[] => {
  const width = right.length + 1;
  const lengths = new Uint32Array((left.length + 1) * width);
  const at = (i: number, j: number) => lengths[i * width + j] ?? 0;

  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      lengths[i * width + j] = left[i] === right[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }

  const matches: Match[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      matches.push([leftStart + i, rightStart + j]);
      i += 1;
      j += 1;
    } else if (at(i + 1, j) >= at(i, j + 1)) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return matches;
};

const indexUnique = (keys: string[]): Map<string, number> => {
  const indexes = new Map<string, number>();
  const repeated = new Set<string>();
  keys.forEach((key, index) => {
    if (indexes.has(key)) repeated.add(key);
    indexes.set(key, index);
  });
  repeated.forEach((key) => indexes.delete(key));
  return indexes;
};

/** Longest run of matches whose right indexes increase, among items unique on both sides. */
const findAnchors = (left: string[], right: string[]): Match[] => {
  const uniqueRight = indexUnique(right);
  const candidates: Match[] = [];
  indexUnique(left).forEach((leftIndex, key) => {
    const rightIndex = uniqueRight.get(key);
    if (rightIndex !== undefined) candidates.push([leftIndex, rightIndex]);
  });
  candidates.sort((a, b) => a[0] - b[0]);

  type Link = { match: Match; previous: Link | undefined };
  const tails: Link[] = [];
  candidates.forEach((match) => {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((tails[middle]?.match[1] ?? Infinity) < match[1]) low = middle + 1;
      else high = middle;
    }
    tails[low] = { match, previous: tails[low - 1] };
  });

  const anchors: Match[] = [];
  for (let link = tails[tails.length - 1]; link; link = link.previous) anchors.push(link.match);
  return anchors.reverse();
};

const findMatches = (left: string[], right: string[], leftStart = 0, rightStart = 0): Match[] => {
  const matches: Match[] = [];
  let start = 0;
  while (start < left.length && start < right.length && left[start] === right[start]) {
    matches.push([leftStart + start, rightStart + start]);
    start += 1;
  }

  let leftEnd = left.length;
  let rightEnd = right.length;
  const suffix: Match[] = [];
  while (leftEnd > start && rightEnd > start && left[leftEnd - 1] === right[rightEnd - 1]) {
    leftEnd -= 1;
    rightEnd -= 1;
    suffix.push([leftStart + leftEnd, rightStart + rightEnd]);
  }

  const leftMiddle = left.slice(start, leftEnd);
  const rightMiddle = right.slice(start, rightEnd);
  const leftOffset = leftStart + start;
  const rightOffset = rightStart + start;

  if (leftMiddle.length * rightMiddle.length <= MAX_TABLE_CELLS) {
    matches.push(...matchWithTable(leftMiddle, rightMiddle, leftOffset, rightOffset));
  } else {
    let leftDone = 0;
    let rightDone = 0;
    const anchors = findAnchors(leftMiddle, rightMiddle);
    anchors.forEach(([leftIndex, rightIndex]) => {
      findMatches(
        leftMiddle.slice(leftDone, leftIndex),
        rightMiddle.slice(rightDone, rightIndex),
        leftOffset + leftDone,
        rightOffset + rightDone,
      ).forEach((match) => matches.push(match));
      matches.push([leftOffset + leftIndex, rightOffset + rightIndex]);
      leftDone = leftIndex + 1;
      rightDone = rightIndex + 1;
    });
    if (anchors.length > 0) {
      findMatches(
        leftMiddle.slice(leftDone),
        rightMiddle.slice(rightDone),
        leftOffset + leftDone,
        rightOffset + rightDone,
      ).forEach((match) => matches.push(match));
    }
  }

  suffix.reverse().forEach((match) => matches.push(match));
  return matches;
};

/**
 * Aligns two lists. Each key function gets a turn on the items still unmatched: the first should
 * identify equal items, the next ones items that are probably the same. What remains between two
 * matches is paired by position. A null key never matches.
 */
export const alignSequences = <T>(
  left: T[],
  right: T[],
  keyFunctions: Array<(item: T) => string | null>,
): AlignedPair[] => {
  const alignRange = (leftFrom: number, leftTo: number, rightFrom: number, rightTo: number, turn: number): AlignedPair[] => {
    const keyOf = keyFunctions[turn];
    const pairs: AlignedPair[] = [];

    if (!keyOf || leftFrom === leftTo || rightFrom === rightTo) {
      for (let offset = 0; leftFrom + offset < leftTo || rightFrom + offset < rightTo; offset += 1) {
        const leftIndex = leftFrom + offset;
        const rightIndex = rightFrom + offset;
        if (leftIndex >= leftTo) pairs.push([null, rightIndex]);
        else if (rightIndex >= rightTo) pairs.push([leftIndex, null]);
        else pairs.push([leftIndex, rightIndex]);
      }
      return pairs;
    }

    const keysOf = (items: T[], from: number, to: number, side: string) =>
      items.slice(from, to).map((item, index) => keyOf(item) ?? `unmatched ${side} ${index}`);
    const matches = findMatches(
      keysOf(left, leftFrom, leftTo, "left"),
      keysOf(right, rightFrom, rightTo, "right"),
      leftFrom,
      rightFrom,
    );

    let leftDone = leftFrom;
    let rightDone = rightFrom;
    matches.forEach(([leftIndex, rightIndex]) => {
      alignRange(leftDone, leftIndex, rightDone, rightIndex, turn + 1).forEach((pair) => pairs.push(pair));
      pairs.push([leftIndex, rightIndex]);
      leftDone = leftIndex + 1;
      rightDone = rightIndex + 1;
    });
    alignRange(leftDone, leftTo, rightDone, rightTo, turn + 1).forEach((pair) => pairs.push(pair));
    return pairs;
  };

  return alignRange(0, left.length, 0, right.length, 0);
};
