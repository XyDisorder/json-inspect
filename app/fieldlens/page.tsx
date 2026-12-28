"use client";

import { useState } from "react";
import JsonInput from "@/components/inspector/JsonInput";
import JsonPaths from "@/components/inspector/JsonPaths";
import JsonTree from "@/components/inspector/JsonTree";
import SchemaView from "@/components/inspector/SchemaView";
import Tabs, { tabId } from "@/components/ui/Tabs";
import TsTypesView from "@/components/inspector/TsTypesView";
import JsonCompare from "@/components/compare/JsonCompare";
import JsonCompareInput from "@/components/compare/JsonCompareInput";
import Footer from "@/components/ui/Footer";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useJsonComparison } from "@/lib/useJsonComparison";
import { useJsonInspector } from "@/lib/useJsonInspector";

const tabs = [
  { id: "tree", label: "Tree" },
  { id: "paths", label: "Paths" },
  { id: "types", label: "Types" },
  { id: "schema", label: "Schema" },
];

const VIEW_PANEL_ID = "json-view";

const FieldLensPage = () => {
  const inspector = useJsonInspector();
  const { left, right, diffs } = useJsonComparison();
  const [activeTab, setActiveTab] = useState<string>("tree");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [panelMode, setPanelMode] = useState<"split" | "input" | "output">("split");
  const [compareMode, setCompareMode] = useState(false);

  return (
    <>
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
        <header className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.4em] text-emerald-700 dark:text-emerald-300">Developer Tool</p>
              <h1 className="text-4xl font-semibold text-gray-900 dark:text-white">JsonInspect - Inspect, diff, explore.</h1>
              <p className="text-gray-600 dark:text-slate-400">Paste JSON - Explore - Generate Types</p>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-4 border-b border-gray-200 dark:border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300 font-semibold">View Mode</span>
            <div role="group" aria-label="View mode" className="flex rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-black/30 p-1 text-gray-800 dark:text-white shadow-sm dark:shadow-none">
              <button
                type="button"
                aria-pressed={!compareMode}
                onClick={() => setCompareMode(false)}
                title="Inspect and explore JSON structure"
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  !compareMode ? "bg-emerald-700 text-white dark:bg-emerald-400/20 dark:text-white" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
                }`}
              >
                Inspector
              </button>
              <button
                type="button"
                aria-pressed={compareMode}
                onClick={() => setCompareMode(true)}
                title="Compare two JSON files"
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  compareMode ? "bg-amber-700 text-white dark:bg-amber-400/20 dark:text-amber-300" : "text-gray-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-200"
                }`}
              >
                Compare
              </button>
            </div>
          </div>

          {!compareMode && (
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300 font-semibold">Layout</span>
              <div role="group" aria-label="Layout" className="flex rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-black/30 p-1 text-gray-800 dark:text-white shadow-sm dark:shadow-none">
                <button
                  type="button"
                  aria-pressed={panelMode === "input"}
                  onClick={() => setPanelMode("input")}
                  title="Show only input panel"
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    panelMode === "input" ? "bg-emerald-700 text-white dark:bg-emerald-400/20 dark:text-white" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
                  }`}
                >
                  Input Only
                </button>
                <button
                  type="button"
                  aria-pressed={panelMode === "split"}
                  onClick={() => setPanelMode("split")}
                  title="Show both input and output panels"
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    panelMode === "split" ? "bg-emerald-700 text-white dark:bg-emerald-400/20 dark:text-white" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
                  }`}
                >
                  Split View
                </button>
                <button
                  type="button"
                  aria-pressed={panelMode === "output"}
                  onClick={() => setPanelMode("output")}
                  title="Show only output panel"
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    panelMode === "output" ? "bg-emerald-700 text-white dark:bg-emerald-400/20 dark:text-white" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
                  }`}
                >
                  Output Only
                </button>
              </div>
            </div>
          )}
        </div>

        {compareMode ? (
          <section className="space-y-6">
            <div className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-raised/80 p-6 shadow-sm dark:shadow-glow">
              <JsonCompareInput left={left} right={right} diffs={diffs} />
            </div>
            {left.json !== undefined && right.json !== undefined && (
              <div className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-raised/80 p-6 shadow-sm dark:shadow-glow">
                <div className="mb-4">
                  <h2 className="text-sm uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">DIFFERENCES</h2>
                  <p className="text-xs text-gray-600 dark:text-slate-400">Visual comparison of the two JSON structures</p>
                </div>
                <JsonCompare leftJson={left.json} rightJson={right.json} />
              </div>
            )}
          </section>
        ) : (
          <section
            className={`grid gap-8 ${
              panelMode === "split" ? "lg:grid-cols-2" : "grid-cols-1"
            }`}
          >
            <div
              className={`rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-raised/80 p-6 shadow-sm dark:shadow-glow ${
                panelMode === "output" ? "hidden" : ""
              }`}
            >
              <JsonInput
                value={inspector.text}
                error={inspector.error}
                onChange={inspector.changeText}
                onFormat={inspector.format}
              />
            </div>

            <div
              className={`rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-surface-raised/80 p-6 shadow-sm dark:shadow-glow ${
                panelMode === "input" ? "hidden" : ""
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Tabs label="JSON views" panelId={VIEW_PANEL_ID} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
                <label className="flex w-full max-w-xs items-center gap-2 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-black/20 px-3 py-1 text-sm text-gray-700 dark:text-slate-300 focus-within:ring-2 focus-within:ring-emerald-400/60 focus-within:border-emerald-500 dark:focus-within:border-emerald-300 focus-within:text-gray-900 dark:focus-within:text-white shadow-sm dark:shadow-none">
                  <span className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-slate-400">Search</span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="key, path, value..."
                    className="w-full bg-transparent text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-400 focus:outline-none"
                  />
                </label>
              </div>
              <div
                id={VIEW_PANEL_ID}
                role="tabpanel"
                aria-labelledby={tabId(VIEW_PANEL_ID, activeTab)}
                className="mt-6 min-h-[520px]"
              >
                {activeTab === "tree" && (
                  <JsonTree key={inspector.version} tree={inspector.tree} searchTerm={searchTerm} />
                )}
                {activeTab === "paths" && <JsonPaths paths={inspector.paths} searchTerm={searchTerm} />}
                {activeTab === "types" && <TsTypesView types={inspector.tsTypes} />}
                {activeTab === "schema" && <SchemaView schema={inspector.schema} />}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
    <Footer />
    </>
  );
};

export default FieldLensPage;
