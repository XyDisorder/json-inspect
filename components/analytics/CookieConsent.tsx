"use client";

import Link from "next/link";
import {
  GA_MEASUREMENT_ID,
  setAnalyticsConsent,
  useAnalyticsConsent,
  useAnalyticsSettingsOpen,
} from "@/lib/analyticsConsent";

// Both choices share one style on purpose: refusing must be as easy as accepting.
const buttonClass =
  "flex-1 rounded-full border border-emerald-500 dark:border-emerald-400 px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-500/20 sm:flex-none";

const CookieConsent = () => {
  const consent = useAnalyticsConsent();
  const settingsOpen = useAnalyticsSettingsOpen();

  if (!GA_MEASUREMENT_ID || (consent !== "unset" && !settingsOpen)) {
    return null;
  }

  return (
    <section
      aria-label="Cookie settings"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-3xl rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-slate-900 p-4 shadow-lg"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-xs leading-5 text-gray-700 dark:text-slate-300">
          Can we use Google Analytics cookies to count visits? Your JSON is never sent.{" "}
          <Link href="/cookie-policy" className="text-emerald-700 dark:text-emerald-300 underline">
            Cookie Policy
          </Link>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setAnalyticsConsent("denied")} className={buttonClass}>
            Refuse
          </button>
          <button type="button" onClick={() => setAnalyticsConsent("granted")} className={buttonClass}>
            Accept
          </button>
        </div>
      </div>
    </section>
  );
};

export default CookieConsent;
