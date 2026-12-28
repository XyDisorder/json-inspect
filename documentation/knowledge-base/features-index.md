# Features index (live status)

| Feature | Status | Product doc | Key files |
|---|---|---|---|
| JSON input: live parse, format, copy, fullscreen | shipped | — | `components/inspector/JsonInput.tsx`, `lib/useJsonInspector.ts`, `lib/jsonValidator.ts` |
| Tree view | shipped | — | `components/inspector/JsonTree.tsx`, `lib/treeBuilder.ts` |
| Path explorer | shipped | — | `components/inspector/JsonPaths.tsx`, `lib/jsonToPaths.ts` |
| TypeScript generator | shipped | — | `components/inspector/TsTypesView.tsx`, `lib/jsonToTs.ts` |
| Schema view | shipped | — | `components/inspector/SchemaView.tsx`, `lib/jsonToSchema.ts` |
| JSON comparison: filters, highlighting, fullscreen | shipped | — | `components/compare/JsonCompare.tsx`, `components/compare/JsonCompareInput.tsx`, `lib/useJsonComparison.ts`, `lib/compareDraft.ts`, `lib/jsonCompare.ts`, `lib/jsonCompareText.ts`, `lib/jsonTextScan.ts`, `lib/jsonPathToLine.ts`, `lib/useJsonCompareHighlight.ts` |
| Search with previous / next | shipped | — | `lib/useJsonSearch.ts`, `components/ui/JsonSearchBar.tsx` |
| Input saved between visits | shipped | — | `lib/savedText.ts` |
| Light / dark theme | shipped | — | `components/ui/ThemeProvider.tsx`, `lib/savedText.ts` |
| Keyboard and screen reader support, checked by axe | shipped | — | `e2e/accessibility.spec.ts`, `components/ui/FullscreenDialog.tsx`, `components/ui/JsonStatus.tsx`, `components/ui/Tabs.tsx` |
| Legal and contact pages | shipped | — | `app/privacy-policy/page.tsx`, `app/cookie-policy/page.tsx` |
| SEO metadata and share image | shipped | — | `lib/siteUrl.ts`, `app/layout.tsx`, `app/opengraph-image.tsx`, `components/seo/StructuredData.tsx` |
| Analytics with opt-in consent | shipped | — | `lib/analyticsConsent.ts`, `components/analytics/GoogleAnalytics.tsx`, `components/analytics/CookieConsent.tsx`, `components/analytics/CookieSettingsButton.tsx` |

## Known defects

The nine found at adoption and in phase 2 slice 1 were fixed in slice 2, each with a test or a browser check.

Found by reading during slice 2, not reproduced in a browser:
- A duplicate key is not highlighted when its final value is unchanged: the page keeps the object
  diff ("unchanged") for that path. The page also reformats valid input, which removes duplicates.

Fixed in slice 3: an invalid compare draft is now kept when switching modes, formatted inspector text is saved,
and full or blocked storage no longer breaks typing.
