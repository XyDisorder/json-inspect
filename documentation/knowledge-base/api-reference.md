# API reference (current state)

No HTTP API. External surface is limited to the following.

## Generated routes
- `/robots.txt` — `app/robots.ts`
- `/sitemap.xml` — `app/sitemap.ts`
- `/manifest.webmanifest` — `app/manifest.ts`
- `/apple-icon` — `app/apple-icon.tsx`
- `/opengraph-image` — `app/opengraph-image.tsx`; every page defining `openGraph` must list `OG_IMAGE`

## localStorage keys
| Key | Owner |
|---|---|
| fieldlens-inspector-json | `lib/savedText.ts` |
| fieldlens-compare-left-json, fieldlens-compare-right-json | `lib/savedText.ts` |
| theme | `components/ui/ThemeProvider.tsx` |
| analytics-consent | `lib/analyticsConsent.ts` — choice and timestamp, expires after about six months |

Renaming a key loses users' saved input.

## Environment variables (all public)
- `NEXT_PUBLIC_SITE_URL` — read in `lib/siteUrl.ts`, falls back to `https://jsoninspect.com`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — enables Google Analytics
- `NEXT_PUBLIC_GOOGLE_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`, `NEXT_PUBLIC_YANDEX_VERIFICATION`
