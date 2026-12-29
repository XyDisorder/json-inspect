import { formatJson, listDuplicateKeys, readJsonDocument } from "@/lib/jsonDocument";
import { validateJson } from "@/lib/jsonValidator";

export type CompareDraft = {
  text: string;
  /** Last text that was reformatted, used to tell a real change from added spaces. */
  formatted: string;
};

/**
 * Reformats valid JSON once its content changes. Spaces and line breaks alone are left as typed:
 * otherwise pressing Enter before adding a key would be undone at once. Text with a duplicate key
 * is also left as typed, because reformatting would silently drop one of the values.
 */
export const editCompareDraft = (nextText: string, formatted: string): CompareDraft => {
  if (!nextText) return { text: "", formatted: "" };

  if (!validateJson(nextText).valid) return { text: nextText, formatted };

  const nextFormatted = formatJson(readJsonDocument(nextText));
  return nextFormatted === formatted || listDuplicateKeys(nextText).length > 0
    ? { text: nextText, formatted }
    : { text: nextFormatted, formatted: nextFormatted };
};
