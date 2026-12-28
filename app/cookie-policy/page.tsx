import Link from "next/link";
import Footer from "@/components/ui/Footer";
import { GITHUB_URL, OG_IMAGE } from "@/lib/siteUrl";
import CookieSettingsButton from "@/components/analytics/CookieSettingsButton";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Cookie policy for JsonInspect. Analytics cookies are used only if you accept them. Your JSON stays in your browser.",
  keywords: ["JsonInspect cookies", "cookie policy", "analytics cookies", "localStorage"],
  openGraph: {
    title: "Cookie Policy — JsonInspect",
    description: "Analytics cookies are used only if you accept them. Your JSON stays in your browser.",
    type: "website",
    url: "/cookie-policy",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "/cookie-policy",
  },
};

export default function CookiePolicyPage() {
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
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">Cookie Policy</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400">Last updated: December 26, 2026</p>
        </header>

        <div className="prose prose-invert max-w-none space-y-6 text-sm text-gray-700 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">1. Introduction</h2>
            <p>
              This Cookie Policy explains how JsonInspect uses cookies and similar technologies. Analytics cookies are optional and are only set if you accept them.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">2. What Are Cookies?</h2>
            <p>
              Cookies are small text files that are stored on your device when you visit a website. They are commonly used to remember your preferences and improve your browsing experience.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">3. What JsonInspect Stores</h2>
            <p>
              <strong className="text-emerald-700 dark:text-emerald-300">No analytics cookie is set unless you accept.</strong> If you do, Google Analytics sets:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li><strong>_ga</strong>: a random identifier that distinguishes visitors, kept for up to 13 months</li>
              <li><strong>_ga_*</strong>: keeps track of the current visit, kept for up to 13 months</li>
            </ul>
            <p>
              JsonInspect also uses browser localStorage (not cookies) to remember:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>Your JSON inputs</li>
              <li>Your light or dark theme</li>
              <li>Your cookie choice, which we ask you to confirm again after six months</li>
            </ul>
            <p>
              This localStorage data stays on your device and is never transmitted to any server.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">4. Third Parties</h2>
            <p>
              Google Analytics is the only third-party tracking service we use, and only with your consent. We do not use advertising networks or social media tracking pixels. Our{" "}
              <Link href="/privacy-policy" className="text-emerald-700 dark:text-emerald-300 underline transition hover:text-emerald-800 dark:hover:text-emerald-200">
                Privacy Policy
              </Link>{" "}
              explains what Google receives.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">5. Hosting Platform Cookies</h2>
            <p>
              If JsonInspect is hosted on platforms like Vercel, Netlify, or similar services, these platforms may set essential cookies for:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>Security and authentication</li>
              <li>Load balancing</li>
              <li>Performance optimization</li>
            </ul>
            <p>
              These cookies are set by the hosting platform, not by JsonInspect, and are standard for web hosting services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">6. Managing Cookies and Local Storage</h2>
            <p>
              You can accept or refuse analytics cookies at any time:{" "}
              <CookieSettingsButton className="text-emerald-700 dark:text-emerald-300 underline transition hover:text-emerald-800 dark:hover:text-emerald-200" />
            </p>
            <p>
              You can also manage or clear localStorage data in your browser:
            </p>
            <ul className="ml-6 list-disc space-y-2">
              <li>
                <strong>Chrome/Edge:</strong> DevTools → Application → Local Storage
              </li>
              <li>
                <strong>Firefox:</strong> DevTools → Storage → Local Storage
              </li>
              <li>
                <strong>Safari:</strong> DevTools → Storage → Local Storage
              </li>
            </ul>
            <p>
              Clearing localStorage will remove your saved JSON inputs, theme, and cookie choice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">7. Changes to This Policy</h2>
            <p>
              We may update this Cookie Policy from time to time. The &quot;Last updated&quot; date at the top indicates when changes were made.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">8. Contact</h2>
            <p>
              If you have questions about this Cookie Policy, please open an issue on the{" "}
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

