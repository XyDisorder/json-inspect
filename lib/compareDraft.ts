import { validateJson } from "@/lib/jsonValidator";

export type CompareDraft = {
  text: string;
  /** Last text that was reformatted, used to tell a real change from added spaces. */
  formatted: string;
};

/**
 * Reformats valid JSON once its content changes. Spaces and line breaks alone are left as typed:
 * otherwise pressing Enter before adding a key would be undone at once.
 */
export const editCompareDraft = (nextText: string, formatted: string): CompareDraft => {
  if (!nextText) return { text: "", formatted: "" };

  const { valid, value } = validateJson(nextText);
  if (!valid) return { text: nextText, formatted };

  const nextFormatted = JSON.stringify(value, null, 2);
  return nextFormatted === formatted
    ? { text: nextText, formatted }
    : { text: nextFormatted, formatted: nextFormatted };
};
