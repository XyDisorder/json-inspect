"use client";

import type { FC, KeyboardEvent } from "react";

type TabConfig = {
  id: string;
  label: string;
};

type TabsProps = {
  label: string;
  /** Id of the `role="tabpanel"` element that shows the active tab. */
  panelId: string;
  tabs: TabConfig[];
  activeTab: string;
  onChange: (id: string) => void;
};

export const tabId = (panelId: string, id: string) => `${panelId}-tab-${id}`;

const Tabs: FC<TabsProps> = ({ label, panelId, tabs, activeTab, onChange }) => {
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const target = tabs[targets[event.key] ?? -1];
    if (!target) return;
    event.preventDefault();
    onChange(target.id);
    document.getElementById(tabId(panelId, target.id))?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="flex gap-4 border-b border-gray-200 dark:border-white/10">
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            id={tabId(panelId, tab.id)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={panelId}
            tabIndex={isActive ? 0 : -1}
            className={`relative pb-3 text-sm font-medium transition-colors ${
              isActive ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
            }`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
            <span
              className="absolute left-0 bottom-0 h-0.5 rounded-full bg-emerald-500 dark:bg-emerald-300 transition-all duration-300"
              style={{ width: isActive ? "100%" : "0%" }}
            />
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
