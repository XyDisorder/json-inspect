import { useMemo, useState } from "react";
import { editCompareDraft } from "@/lib/compareDraft";
import { compareJson } from "@/lib/jsonCompare";
import { formatJson, readJsonDocument } from "@/lib/jsonDocument";
import { validateJson } from "@/lib/jsonValidator";
import { savedLeftText, savedRightText, useSavedText, type SavedText } from "@/lib/savedText";

export type CompareSide = {
  text: string;
  /** False while the text is empty or is not JSON. */
  isValid: boolean;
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
    const nextText = formatJson(readJsonDocument(text));
    setFormatted(nextText);
    saved.write(nextText);
  };

  return {
    text,
    isValid: parsed.valid,
    error: text ? (parsed.error ?? null) : null,
    changeText,
    format,
    clear: () => changeText(""),
  };
};

export const useJsonComparison = () => {
  const left = useCompareSide(savedLeftText);
  const right = useCompareSide(savedRightText);

  // Empty while either side has no JSON.
  const diffs = useMemo(
    () => (left.isValid && right.isValid ? compareJson(left.text, right.text) : []),
    [left.isValid, right.isValid, left.text, right.text],
  );

  return { left, right, diffs };
};
