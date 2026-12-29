import { describe, expect, it } from "vitest";
import { editCompareDraft } from "@/lib/compareDraft";

const formatted = '{\n  "a": 1\n}';

describe("editCompareDraft", () => {
  it("reformats valid JSON when its content changes", () => {
    expect(editCompareDraft('{"a":1}', "")).toEqual({ text: formatted, formatted });
  });

  it("keeps a line break typed inside unchanged JSON", () => {
    const typed = '{\n  "a": 1\n\n}';
    expect(editCompareDraft(typed, formatted)).toEqual({ text: typed, formatted });
  });

  it("keeps invalid text as typed", () => {
    const typed = '{\n  "a": 1,\n}';
    expect(editCompareDraft(typed, formatted)).toEqual({ text: typed, formatted });
  });

  it("does not round large numbers", () => {
    expect(editCompareDraft('[12345678901234567890]', "").text).toBe("[\n  12345678901234567890\n]");
  });

  it("keeps text with a duplicate key as typed, since reformatting would drop one", () => {
    const typed = '{"a":1,"a":2}';
    expect(editCompareDraft(typed, formatted)).toEqual({ text: typed, formatted });
  });

  it("reformats the same key used in different objects", () => {
    expect(editCompareDraft('[{"a":1},{"a":1}]', "").text).toBe(JSON.stringify([{ a: 1 }, { a: 1 }], null, 2));
  });

  it("empties completely", () => {
    expect(editCompareDraft("", formatted)).toEqual({ text: "", formatted: "" });
  });

  it.each(["null", "0", "false", '""'])("accepts %s as JSON", (text) => {
    expect(editCompareDraft(text, formatted).formatted).toBe(text);
  });
});
