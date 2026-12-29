"use client";

import { useState } from "react";
import ActionButton from "@/components/ui/ActionButton";
import { downloadText } from "@/lib/downloadText";

type OutputPanelProps = {
  title: string;
  /** Names the scrollable result for screen readers. */
  label: string;
  text: string;
  fileName: string;
  copyLabel?: string;
};

const OutputPanel = ({ title, label, text, fileName, copyLabel = "Copy" }: OutputPanelProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-gray-600 dark:text-slate-400">{title}</p>
        <div className="flex gap-2">
          <ActionButton onClick={handleCopy}>{copied ? "Copied" : copyLabel}</ActionButton>
          <ActionButton onClick={() => downloadText(text, fileName)}>Download</ActionButton>
        </div>
      </div>
      <pre
        role="region"
        aria-label={label}
        tabIndex={0}
        className="max-h-[480px] overflow-auto rounded-2xl bg-white dark:bg-slate-950/50 p-4 text-xs leading-6 text-gray-900 dark:text-slate-100 shadow-inner border border-gray-200 dark:border-transparent"
      >
        {text}
      </pre>
    </div>
  );
};

export default OutputPanel;
