import { useSyncExternalStore } from "react";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

export type AnalyticsConsent = "granted" | "denied";
/** "pending" is only used before hydration, when the stored choice cannot be read yet. */
export type AnalyticsConsentState = AnalyticsConsent | "unset" | "pending";

const STORAGE_KEY = "analytics-consent";
/** Ask again after about six months. */
const CONSENT_MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000;

const listeners = new Set<() => void>();
// Used when localStorage is unavailable, so the choice still holds for the visit.
let fallbackValue: string | null = null;
let settingsOpen = false;

const notify = (): void => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

const readStoredValue = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? fallbackValue;
  } catch {
    return fallbackValue;
  }
};

/** Stored as "<choice>:<timestamp>". Anything malformed or expired counts as no choice. */
const readConsent = (): AnalyticsConsentState => {
  const [choice, savedAt] = (readStoredValue() ?? "").split(":");
  if (choice !== "granted" && choice !== "denied") return "unset";
  const age = Date.now() - Number(savedAt);
  return age >= 0 && age < CONSENT_MAX_AGE_MS ? choice : "unset";
};

const deleteAnalyticsCookies = (): void => {
  const hostParts = window.location.hostname.split(".");
  const domains = hostParts.map((_, index) => `; domain=.${hostParts.slice(index).join(".")}`);

  document.cookie
    .split(";")
    .map((cookie) => (cookie.split("=")[0] ?? "").trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"))
    .forEach((name) => {
      ["", ...domains].forEach((domain) => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      });
    });
};

export const setAnalyticsConsent = (choice: AnalyticsConsent): void => {
  // Google's documented opt-out flag: stops a tag that is already loaded.
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = choice === "denied";
  if (choice === "denied") deleteAnalyticsCookies();

  fallbackValue = `${choice}:${Date.now()}`;
  try {
    localStorage.setItem(STORAGE_KEY, fallbackValue);
  } catch {
    // Storage blocked: fallbackValue keeps the choice for this visit.
  }
  settingsOpen = false;
  notify();
};

export const openAnalyticsSettings = (): void => {
  settingsOpen = true;
  notify();
};

export const useAnalyticsConsent = (): AnalyticsConsentState =>
  useSyncExternalStore<AnalyticsConsentState>(subscribe, readConsent, () => "pending");

export const useAnalyticsSettingsOpen = (): boolean =>
  useSyncExternalStore(subscribe, () => settingsOpen, () => false);

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}
