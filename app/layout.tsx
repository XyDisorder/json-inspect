import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import CookieConsent from "@/components/analytics/CookieConsent";
import StructuredData from "@/components/seo/StructuredData";
import { SITE_URL } from "@/lib/siteUrl";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const siteUrl = SITE_URL;
const siteName = "JsonInspect";
const siteDescription =
  "Free online JSON inspector and validator. Explore JSON structures, generate TypeScript types, compare JSON files, and extract paths instantly. 100% client-side, no data leaves your browser.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JsonInspect - Inspect, diff, explore.",
    template: "%s | JsonInspect",
  },
  description: siteDescription,
  keywords: [
    "JSON inspector",
    "JSON validator",
    "JSON viewer",
    "JSON editor",
    "TypeScript generator",
    "JSON compare",
    "JSON diff",
    "JSON path extractor",
    "JSON schema generator",
    "online JSON tool",
    "JSON formatter",
    "JSON parser",
  ],
  authors: [{ name: "XyDisorder" }],
  creator: "XyDisorder",
  publisher: "XyDisorder",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName,
    title: "JsonInspect - Inspect, diff, explore.",
    description: siteDescription,
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "JsonInspect - Inspect, diff, explore.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JsonInspect - Inspect, diff, explore.",
    description: siteDescription,
    images: [`${siteUrl}/og-image.png`],
    creator: "@jsoninspect",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION && {
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    }),
    ...(process.env.NEXT_PUBLIC_BING_VERIFICATION && {
      bing: process.env.NEXT_PUBLIC_BING_VERIFICATION,
    }),
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && {
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    }),
  },
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon",
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "JsonInspect",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100`}>
        <StructuredData />
        <GoogleAnalytics />
        <ThemeProvider>{children}</ThemeProvider>
        <CookieConsent />
      </body>
    </html>
  );
}
