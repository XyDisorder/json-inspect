import { useMemo, useState } from "react";
import { listDuplicateKeys } from "@/lib/jsonTextScan";

/**
 * Asks before formatting text that repeats keys, because formatting keeps only their last value.
 * The question belongs to the text it was asked for: editing the text withdraws it.
 */
export const useFormatWarning = (text: string, isValid: boolean, format: () => void) => {
  const [askedText, setAskedText] = useState<string | null>(null);
  const isAsking = isValid && askedText === text;
  const duplicateKeys = useMemo(() => (isAsking ? listDuplicateKeys(text) : []), [isAsking, text]);

  return {
    /** Keys that would lose a value; empty while there is nothing to confirm. */
    duplicateKeys,
    requestFormat: () => {
      if (isValid && listDuplicateKeys(text).length > 0) {
        setAskedText(text);
      } else {
        format();
      }
    },
    confirm: () => {
      setAskedText(null);
      format();
    },
    cancel: () => setAskedText(null),
  };
};
