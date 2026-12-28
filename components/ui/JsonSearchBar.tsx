"use client";

type JsonSearchBarProps = {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  matchCount: number;
  matchIndex: number;
  onPrev: () => void;
  onNext: () => void;
  /** Shows a compact bar with no visible label; this names the field instead. */
  compactLabel?: string;
};

const JsonSearchBar = ({ searchTerm, onSearchChange, matchCount, matchIndex, onPrev, onNext, compactLabel }: JsonSearchBarProps) => {
  if (compactLabel) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label={compactLabel}
          placeholder="Search..."
          className="flex-1 rounded-full bg-white dark:bg-slate-900/60 px-3 py-1.5 text-xs text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 border border-gray-200 dark:border-transparent"
        />
        <span role="status" className="text-xs text-gray-600 dark:text-slate-400 whitespace-nowrap">
          {matchCount > 0 && `${matchIndex + 1}/${matchCount}`}
        </span>
        {matchCount > 0 && (
          <>
            <button
              type="button"
              onClick={onPrev}
              disabled={!matchCount}
              title="Previous match"
              aria-label="Previous match"
              className="rounded-full border border-gray-200 dark:border-white/10 px-2 py-1 text-xs text-gray-700 dark:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-transparent hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-300 transition"
            >
              ←
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!matchCount}
              title="Next match"
              aria-label="Next match"
              className="rounded-full border border-gray-200 dark:border-white/10 px-2 py-1 text-xs text-gray-700 dark:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-transparent hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-300 transition"
            >
              →
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 dark:border-white/5 bg-white dark:bg-black/20 p-3 text-sm text-gray-800 dark:text-slate-200 shadow-sm dark:shadow-none sm:flex-row sm:items-center sm:justify-between">
      <label className="flex flex-1 items-center gap-3">
        <span className="text-xs uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300 font-semibold">Search</span>
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search for keys, values, or paths..."
          className="w-full rounded-full bg-white dark:bg-slate-900/60 px-4 py-1.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 border border-gray-200 dark:border-transparent"
        />
      </label>
      <div className="flex items-center gap-3">
        <span role="status" className="text-xs font-medium text-gray-700 dark:text-slate-300 whitespace-nowrap">
          {matchCount
            ? `${matchIndex + 1} of ${matchCount} matches`
            : searchTerm.trim()
              ? "No matches found"
              : "Ready to search"}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={!matchCount}
            title="Previous match"
            className="rounded-full border border-gray-200 dark:border-white/10 px-3 py-1 text-xs font-medium text-gray-700 dark:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-transparent shadow-sm dark:shadow-none hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-300 transition"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!matchCount}
            title="Next match"
            className="rounded-full border border-gray-200 dark:border-white/10 px-3 py-1 text-xs font-medium text-gray-700 dark:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-white dark:bg-transparent shadow-sm dark:shadow-none hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-300 transition"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default JsonSearchBar;

