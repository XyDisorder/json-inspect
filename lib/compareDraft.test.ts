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

  it("empties completely", () => {
    expect(editCompareDraft("", formatted)).toEqual({ text: "", formatted: "" });
  });

  it.each(["null", "0", "false", '""'])("accepts %s as JSON", (text) => {
    expect(editCompareDraft(text, formatted).formatted).toBe(text);
  });
});
