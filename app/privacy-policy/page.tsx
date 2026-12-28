import Link from "next/link";
import Footer from "@/components/ui/Footer";
import { GITHUB_URL, OG_IMAGE } from "@/lib/siteUrl";
import CookieSettingsButton from "@/components/analytics/CookieSettingsButton";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "JsonInspect privacy policy. Learn how we protect your data. JsonInspect operates 100% client-side - your JSON data never leaves your browser.",
  keywords: ["JsonInspect privacy", "data protection", "client-side processing", "analytics consent"],
  openGraph: {
    title: "Privacy Policy — JsonInspect",
    description: "JsonInspect operates 100% client-side. Your JSON data never leaves your browser. Visit statistics are collected only if you accept.",
    type: "website",
    url: "/privacy-policy",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <>
    <main className="min-h-screen">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <Link
          href="/fieldlens"
          className="mb-8 inline-block text-sm text-emerald-700 dark:text-emerald-300 transition hover:text-emerald-800 dark:hover:text-emerald-200"
        >
          ← Back to JsonInspect
        </Link>

        <header className="mb-8 space-y-2">
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">Privacy Policy</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400">Last updated: December 28, 2026</p>
        </header>

        <div className="prose prose-invert max-w-none space-y-6 text-sm text-gray-700 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">1. Introduction</h2>
            <p>
              JsonInspect is committed to protecting your privacy. This Privacy Policy explains how we handle data when you use our service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">2. Client-Side Processing</h2>
            <p>
              <strong className="text-emerald-700 dark:text-emerald-300">Your JSON is processed 100% client-side.</strong> It is handled entirely in your web browser and is never transmitted to us or to any third party.
            </p>
            <p>
              This means:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>Your JSON data never leaves your device</li>
              <li>We cannot see, store, or analyze the JSON you paste</li>
              <li>Analytics, if you accept them, never include your JSON</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">3. Local Storage</h2>
            <p>
              JsonInspect uses browser localStorage to save your JSON inputs locally on your device. This feature:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>Stores data only on your device</li>
              <li>Is never transmitted to any server</li>
              <li>Can be cleared at any time through your browser settings</li>
              <li>Is used solely for your convenience</li>
            </ul>
            <p>
              You can disable this feature by clearing your browser&apos;s localStorage for this site.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">4. Visit Statistics (Google Analytics)</h2>
            <p>
              With your consent, we use Google Analytics to count visits and understand which pages are used. It is not loaded unless you accept, and the site works the same if you refuse.
            </p>
            <p>
              If you accept, Google processes:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>The pages you visit, when, and the page that led you there</li>
              <li>Your browser, device type, screen size, and language</li>
              <li>Your approximate location, derived from your IP address</li>
              <li>A random identifier stored in cookies</li>
            </ul>
            <p>
              We do not use this data for advertising. Google may process it outside your country, including in the United States. See{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 dark:text-emerald-300 underline transition hover:text-emerald-800 dark:hover:text-emerald-200"
              >
                how Google uses this information
              </a>
              .
            </p>
            <p>
              Google deletes data tied to that identifier no later than 14 months after your last visit. Overall statistics, which do not identify you, are kept longer.
            </p>
            <p>
              You can change your choice at any time:{" "}
              <CookieSettingsButton className="text-emerald-700 dark:text-emerald-300 underline transition hover:text-emerald-800 dark:hover:text-emerald-200" />
            </p>
            <p>
              We do not require an account or ask for your email address.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">5. Hosting</h2>
            <p>
              JsonInspect is hosted by Netlify, which may keep standard web server logs (IP addresses, access times) to operate and secure the service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">6. Your Rights</h2>
            <p>
              Your saved JSON stays on your device, under your control. For visit statistics, you can withdraw consent at any time; this stops collection and deletes the analytics cookies from this browser.
            </p>
            <p>
              Depending on where you live, you may also have the right to access or delete personal data, or to object to its processing, and to complain to your data protection authority.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">7. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date at the top indicates when changes were made.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">8. Contact</h2>
            <p>
              If you have questions about this Privacy Policy, please open an issue on the{" "}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 dark:text-emerald-300 underline transition hover:text-emerald-800 dark:hover:text-emerald-200"
              >
                GitHub repository
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-gray-200 dark:border-white/10 pt-8">
          <Link
            href="/fieldlens"
            className="text-sm text-emerald-700 dark:text-emerald-300 transition hover:text-emerald-800 dark:hover:text-emerald-200"
          >
            ← Back to JsonInspect
          </Link>
        </div>
      </div>
    </main>
    <Footer />
    </>
  );
}

