import ts from "typescript";
import { describe, expect, it } from "vitest";
import { jsonToTs } from "@/lib/jsonToTs";

const syntaxErrors = (source: string): string[] =>
  (ts.transpileModule(source, { reportDiagnostics: true }).diagnostics ?? []).map((diagnostic) =>
    ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
  );

describe("jsonToTs", () => {
  it("puts Root first, then one type per nested object in alphabetical order", () => {
    expect(jsonToTs({ zoo: { open: true }, app: { name: "x", size: 1, owner: null } })).toBe(
      [
        "type Root = {\n  zoo: RootZoo;\n  app: RootApp;\n};",
        "type RootApp = {\n  name: string;\n  size: number;\n  owner: null;\n};",
        "type RootZoo = {\n  open: boolean;\n};",
      ].join("\n\n"),
    );
  });

  it("merges the types found in an array into a sorted union", () => {
    expect(jsonToTs({ list: ["a", 1, "b", null] })).toBe(
      "type Root = {\n  list: Array<null | number | string>;\n};",
    );
  });

  it("names array items after their parent", () => {
    expect(jsonToTs({ users: [{ id: 1 }, { id: 2 }] })).toBe(
      [
        "type Root = {\n  users: Array<RootUsersItem>;\n};",
        "type RootUsersItem = {\n  id: number;\n};",
      ].join("\n\n"),
    );
  });

  it.each([
    ["text", "type Root = string;"],
    [null, "type Root = null;"],
    [[], "type Root = Array<never>;"],
    [{}, "type Root = Record<string, never>;"],
  ])("handles the root value %j", (value, expected) => {
    expect(jsonToTs(value)).toBe(expected);
  });

  it("generates valid TypeScript for simple keys", () => {
    expect(syntaxErrors(jsonToTs({ user: { firstName: "A" }, items: [{ id: 1 }] }))).toEqual([]);
  });

  // Known defects: fix one, then turn its it.fails into it.
  it.fails("generates valid TypeScript for keys that are not identifiers", () => {
    expect(syntaxErrors(jsonToTs({ "content-type": "json" }))).toEqual([]);
  });

  it.fails("keeps the fields of every object in a mixed array", () => {
    expect(jsonToTs([{ a: 1 }, { b: "x" }])).toMatch(/\bb\??: string/);
  });

  it.fails("keeps objects apart when their type names collide", () => {
    expect(jsonToTs({ "a-b": { x: 1 }, aB: { y: 2 } })).toMatch(/\by: number/);
  });
});
