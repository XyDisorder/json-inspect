import { describe, expect, it } from "vitest";
import { alignSequences } from "@/lib/alignSequences";

const same = (item: unknown) => String(item);

describe("alignSequences", () => {
  it("keeps equal items together around an insertion and a removal", () => {
    expect(alignSequences([1, 2, 3], [0, 1, 3], [same])).toEqual([
      [null, 0],
      [0, 1],
      [1, null],
      [2, 2],
    ]);
  });

  it("pairs what is left between two matches by position", () => {
    expect(alignSequences(["a", "b", "z"], ["a", "c", "d", "z"], [same])).toEqual([
      [0, 0],
      [1, 1],
      [null, 2],
      [2, 3],
    ]);
  });

  it("uses the next key function only on unmatched items", () => {
    const pairs = alignSequences(["x1", "y1"], ["n0", "x2", "y1"], [same, (item) => item.charAt(0)]);
    expect(pairs).toEqual([[null, 0], [0, 1], [1, 2]]);
  });

  it("never matches null keys", () => {
    expect(alignSequences([1], [1, 1], [() => null])).toEqual([[0, 0], [null, 1]]);
  });

  it("handles empty and repeated items", () => {
    expect(alignSequences([], [], [same])).toEqual([]);
    expect(alignSequences([1, 1], [1, 1, 1], [same]).filter(([left]) => left === null)).toHaveLength(1);
  });

  it("uses every index once, in order, on random lists", () => {
    let seed = 7;
    const random = (max: number) => (seed = (seed * 16807) % 2147483647) % max;
    for (let round = 0; round < 200; round += 1) {
      const left = Array.from({ length: random(12) }, () => random(5));
      const right = Array.from({ length: random(12) }, () => random(5));
      const pairs = alignSequences(left, right, [same]);
      expect(pairs.flatMap(([index]) => (index === null ? [] : [index]))).toEqual(left.map((_, index) => index));
      expect(pairs.flatMap(([, index]) => (index === null ? [] : [index]))).toEqual(right.map((_, index) => index));
    }
  });

  it("aligns long lists with changes at both ends quickly", () => {
    const left = Array.from({ length: 20_000 }, (_, index) => index);
    const right = [-1, ...left.slice(0, 9000), -2, ...left.slice(9001), -3];
    const pairs = alignSequences(left, right, [same]);
    expect(pairs.filter(([a, b]) => a !== null && b !== null && left[a] === right[b])).toHaveLength(19_999);
  });
});
