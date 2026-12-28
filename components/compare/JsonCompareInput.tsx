"use client";

import { useState } from "react";
import type { JsonDiff } from "@/lib/jsonCompare";
import type { CompareSide } from "@/lib/useJsonComparison";
import JsonCompareTextarea from "@/components/compare/JsonCompareTextarea";
import FullscreenDialog from "@/components/ui/FullscreenDialog";

type JsonCompareInputProps = {
  left: CompareSide;
  right: CompareSide;
  diffs: JsonDiff[];
};

const JsonCompareInput = ({ left, right, diffs }: JsonCompareInputProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-start gap-2">
          <button
            type="button"
            title="Fullscreen (Esc to exit)"
            aria-label="Fullscreen"
            onClick={() => setIsFullscreen(true)}
            className="rounded-full border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300 transition hover:border-emerald-600 hover:bg-emerald-500/20 dark:hover:border-emerald-300 dark:hover:bg-emerald-500/30 hover:text-emerald-800 dark:hover:text-emerald-200 shadow-sm dark:shadow-none"
          >
            ⛶ Fullscreen
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <JsonCompareTextarea
            side={left}
            diffs={diffs}
            isLeft={true}
            label="JSON LEFT"
            labelColor="text-emerald-700 dark:text-emerald-300"
            placeholder='{"key": "value"}'
          />
          <JsonCompareTextarea
            side={right}
            diffs={diffs}
            isLeft={false}
            label="JSON RIGHT"
            labelColor="text-amber-700 dark:text-amber-300"
            placeholder='{"key": "value"}'
          />
        </div>
      </div>

      {isFullscreen && (
        <FullscreenDialog
          label="Compare, fullscreen"
          onClose={() => setIsFullscreen(false)}
          toolbar={
            <span className="text-xs uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300 font-semibold">Compare Mode</span>
          }
        >
          <div className="flex-1 min-h-0 overflow-hidden p-4">
            <div className="grid h-full gap-4 lg:grid-cols-2">
                <div className="h-full min-h-0">
                  <JsonCompareTextarea
                    side={left}
                    diffs={diffs}
                    isLeft={true}
                    label="JSON LEFT"
                    labelColor="text-emerald-700 dark:text-emerald-300"
                    placeholder='{"key": "value"}'
                    isFullscreen={true}
                  />
                </div>
                <div className="h-full min-h-0">
                  <JsonCompareTextarea
                    side={right}
                    diffs={diffs}
                    isLeft={false}
                    label="JSON RIGHT"
                    labelColor="text-amber-700 dark:text-amber-300"
                    placeholder='{"key": "value"}'
                    isFullscreen={true}
                  />
                </div>
              </div>
          </div>
        </FullscreenDialog>
      )}
    </>
  );
};

export default JsonCompareInput;
