import ts from "typescript";
import { describe, expect, it } from "vitest";
import { jsonToTs } from "@/lib/jsonToTs";
import type { JsonValue } from "@/lib/treeBuilder";

/** Checks `const v: Root = <json>` with the real compiler: catches missing or wrong fields. */
const typeErrors = (values: JsonValue[]): string[] => {
  const sources = new Map(
    values.map((value, index) => [
      `sample${index}.ts`,
      `${jsonToTs(value)}\nexport const v: Root = ${JSON.stringify(value)};`,
    ]),
  );
  const options: ts.CompilerOptions = { strict: true, noEmit: true, types: [], target: ts.ScriptTarget.ES2022 };
  const host = ts.createCompilerHost(options);
  const readSource = host.getSourceFile.bind(host);
  host.getSourceFile = (name, target) => {
    const source = sources.get(name);
    return source === undefined ? readSource(name, target) : ts.createSourceFile(name, source, target);
  };
  return ts
    .getPreEmitDiagnostics(ts.createProgram([...sources.keys()], options, host))
    .map(({ file, messageText }) => `${file?.fileName}: ${ts.flattenDiagnosticMessageText(messageText, " ")}`);
};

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

  it("generates valid TypeScript for keys that are not identifiers", () => {
    expect(syntaxErrors(jsonToTs({ "content-type": "json" }))).toEqual([]);
  });

  it("keeps the fields of every object in a mixed array", () => {
    expect(jsonToTs([{ a: 1 }, { b: "x" }])).toMatch(/\bb\??: string/);
  });

  it("keeps objects apart when their type names collide", () => {
    expect(jsonToTs({ "a-b": { x: 1 }, aB: { y: 2 } })).toMatch(/\by: number/);
  });

  it("marks a field missing from some array items as optional", () => {
    expect(jsonToTs([{ id: 1 }, { id: 2, tag: null }, { id: 3, tag: "x" }])).toBe(
      "type Root = Array<RootItem>;\n\ntype RootItem = {\n  id: number;\n  tag?: null | string;\n};",
    );
  });

  it("merges objects nested inside array items", () => {
    expect(jsonToTs([{ user: { a: 1 } }, { user: { b: 2 } }])).toContain(
      "type RootItemUser = {\n  a?: number;\n  b?: number;\n};",
    );
  });

  it("generates types that accept the JSON they come from", () => {
    expect(
      typeErrors([
        [{ a: 1 }, { b: "x" }, "text", null, []],
        [[], [1], ["a"], [{ x: 1 }, { y: [] }]],
        { "a-b": { x: 1 }, aB: { y: 2 }, AB2: { z: 3 } },
        { "": { a: 1 }, "é": { b: 2 }, root: { c: 3 }, "1": 1, 'q"uote\n': true, class: {} },
        [{ list: [] }, { list: [{ id: 1 }] }, {}],
      ]),
    ).toEqual([]);
  }, 30_000);
});
