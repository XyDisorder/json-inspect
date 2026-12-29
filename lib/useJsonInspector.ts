import { useMemo, useState } from "react";
import { jsonToPaths } from "@/lib/jsonToPaths";
import { jsonToSchema } from "@/lib/jsonToSchema";
import { jsonToTs } from "@/lib/jsonToTs";
import { formatJson, readJsonDocument } from "@/lib/jsonDocument";
import { validateJson } from "@/lib/jsonValidator";
import type { JsonValue } from "@/lib/jsonValue";
import { savedInspectorText, useSavedText } from "@/lib/savedText";
import { buildTree } from "@/lib/treeBuilder";

const sampleJson = {
  name: "JsonInspect",
  version: "1.0.0",
  features: [
    { title: "Tree View", status: "stable" },
    { title: "Paths", status: "beta" },
    { title: "Types", status: "beta" },
  ],
  meta: {
    author: "DevTools",
    tags: ["json", "inspector", "typescript"],
    stats: {
      nodes: 48,
      paths: 48,
    },
  },
} satisfies JsonValue;

const sampleText = JSON.stringify(sampleJson, null, 2);

export const useJsonInspector = () => {
  const text = useSavedText(savedInspectorText) ?? sampleText;
  const parsed = useMemo(() => validateJson(text), [text]);
  const [lastValidText, setLastValidText] = useState(sampleText);
  const [version, setVersion] = useState(0);

  // While the text is invalid, the views keep showing the last valid document.
  const validText = parsed.valid ? text : lastValidText;
  const json = useMemo(() => JSON.parse(validText) as JsonValue, [validText]);

  const changeText = (nextText: string) => {
    setLastValidText(validText);
    if (validateJson(nextText).valid) setVersion((current) => current + 1);
    savedInspectorText.write(nextText);
  };

  const format = () => {
    if (parsed.valid) changeText(formatJson(readJsonDocument(text)));
  };

  return {
    text,
    error: parsed.error ?? null,
    changeText,
    format,
    /** Changes with every new valid document, to reset the tree. */
    version,
    tree: useMemo(() => buildTree(readJsonDocument(validText)), [validText]),
    paths: useMemo(() => jsonToPaths(json), [json]),
    tsTypes: useMemo(() => jsonToTs(json), [json]),
    schema: useMemo(() => jsonToSchema(json), [json]),
  };
};
