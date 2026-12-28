import { useMemo, useState } from "react";
import { jsonToPaths } from "@/lib/jsonToPaths";
import { jsonToSchema } from "@/lib/jsonToSchema";
import { jsonToTs } from "@/lib/jsonToTs";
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
  const [lastValidJson, setLastValidJson] = useState<JsonValue>(sampleJson);
  const [version, setVersion] = useState(0);

  // While the text is invalid, the views keep showing the last valid document.
  const json = parsed.valid ? (parsed.value as JsonValue) : lastValidJson;

  const changeText = (nextText: string) => {
    setLastValidJson(json);
    if (validateJson(nextText).valid) setVersion((current) => current + 1);
    savedInspectorText.write(nextText);
  };

  const format = () => {
    if (parsed.valid) changeText(JSON.stringify(parsed.value, null, 2));
  };

  return {
    text,
    error: parsed.error ?? null,
    changeText,
    format,
    /** Changes with every new valid document, to reset the tree. */
    version,
    tree: useMemo(() => buildTree(json), [json]),
    paths: useMemo(() => jsonToPaths(json), [json]),
    tsTypes: useMemo(() => jsonToTs(json), [json]),
    schema: useMemo(() => jsonToSchema(json), [json]),
  };
};
