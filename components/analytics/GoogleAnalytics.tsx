"use client";

import Script from "next/script";
import { GA_MEASUREMENT_ID, useAnalyticsConsent } from "@/lib/analyticsConsent";

/** 13 months, instead of Google's two-year default. */
const COOKIE_MAX_AGE_SECONDS = 395 * 24 * 60 * 60;

export default function GoogleAnalytics() {
  const consent = useAnalyticsConsent();

  if (!GA_MEASUREMENT_ID || consent !== "granted") {
    return null;
  }

  // Do not set page_path: it sticks to the first page and mislabels later ones.
  // In-app navigation is tracked by GA4 enhanced measurement ("browser history events").
  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              allow_google_signals: false,
              allow_ad_personalization_signals: false,
              cookie_expires: ${COOKIE_MAX_AGE_SECONDS},
              cookie_update: false,
            });
          `,
        }}
      />
    </>
  );
}
