"use client";

import type { RefObject } from "react";
import type { useFormatWarning } from "@/lib/useFormatWarning";

type FormatWarningProps = {
  warning: ReturnType<typeof useFormatWarning>;
  /** Gets the focus once the question is answered, since the buttons disappear. */
  textareaRef: RefObject<HTMLTextAreaElement | null>;
};

const MAX_KEYS_SHOWN = 3;

const buttonClass =
  "rounded-full border border-amber-700 dark:border-amber-300 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200 transition hover:bg-amber-100 dark:hover:bg-amber-500/20";

const FormatWarning = ({ warning, textareaRef }: FormatWarningProps) => {
  const { duplicateKeys, confirm, cancel } = warning;
  if (duplicateKeys.length === 0) return null;

  const hiddenCount = duplicateKeys.length - MAX_KEYS_SHOWN;
  const answer = (action: () => void) => () => {
    action();
    textareaRef.current?.focus();
  };

  return (
    <div
      role="group"
      aria-label="Confirm formatting"
      className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-slate-900 p-3"
    >
      <p role="alert" className="min-w-0 flex-1 basis-60 break-words text-xs leading-5 text-gray-800 dark:text-slate-200">
        Formatting keeps only the last value of duplicate keys:{" "}
        <span className="font-mono font-semibold">{duplicateKeys.slice(0, MAX_KEYS_SHOWN).join(", ")}</span>
        {hiddenCount > 0 && ` and ${hiddenCount} more`}.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={answer(cancel)} className={buttonClass}>
          Cancel
        </button>
        <button type="button" onClick={answer(confirm)} className={buttonClass}>
          Format anyway
        </button>
      </div>
    </div>
  );
};

export default FormatWarning;
