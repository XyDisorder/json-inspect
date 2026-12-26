"use client";

import { GA_MEASUREMENT_ID, openAnalyticsSettings } from "@/lib/analyticsConsent";

const CookieSettingsButton = ({ className }: { className?: string }) => {
  if (!GA_MEASUREMENT_ID) return null;

  return (
    <button type="button" onClick={openAnalyticsSettings} className={className}>
      Cookie settings
    </button>
  );
};

export default CookieSettingsButton;
