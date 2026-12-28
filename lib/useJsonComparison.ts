import { useMemo, useState } from "react";
import { editCompareDraft } from "@/lib/compareDraft";
import { compareJsonDocuments, listJsonDifferences } from "@/lib/jsonCompareText";
import { validateJson } from "@/lib/jsonValidator";
import { savedLeftText, savedRightText, useSavedText, type SavedText } from "@/lib/savedText";
import type { JsonValue } from "@/lib/jsonValue";

export type CompareSide = {
  text: string;
  /** undefined when the text is empty or invalid; null is a JSON value. */
  json: JsonValue | undefined;
  error: string | null;
  changeText: (text: string) => void;
  format: () => void;
  clear: () => void;
};

const useCompareSide = (saved: SavedText): CompareSide => {
  const text = useSavedText(saved) ?? "";
  const parsed = useMemo(() => validateJson(text), [text]);
  const [formatted, setFormatted] = useState<string | null>(null);

  const changeText = (nextText: string) => {
    const draft = editCompareDraft(nextText, formatted ?? text);
    setFormatted(draft.formatted);
    saved.write(draft.text);
  };

  const format = () => {
    if (!parsed.valid) return;
    const nextText = JSON.stringify(parsed.value, null, 2);
    setFormatted(nextText);
    saved.write(nextText);
  };

  return {
    text,
    json: parsed.valid ? parsed.value : undefined,
    error: text ? (parsed.error ?? null) : null,
    changeText,
    format,
    clear: () => changeText(""),
  };
};

export const useJsonComparison = () => {
  const left = useCompareSide(savedLeftText);
  const right = useCompareSide(savedRightText);

  const diffs = useMemo(
    () => compareJsonDocuments(left.json, right.json, left.text, right.text),
    [left.json, right.json, left.text, right.text],
  );

  const differences = useMemo(
    () => listJsonDifferences(left.json, right.json, left.text, right.text),
    [left.json, right.json, left.text, right.text],
  );

  /** `diffs` colours the text areas; `differences` is the list shown to the reader. */
  return { left, right, diffs, differences };
};
