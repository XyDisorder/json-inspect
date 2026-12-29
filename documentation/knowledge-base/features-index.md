# Features index (live status)

| Feature | Status | Product doc | Key files |
|---|---|---|---|
| JSON input: live parse, format, copy, fullscreen | shipped | — | `components/inspector/JsonInput.tsx`, `lib/useJsonInspector.ts`, `lib/jsonValidator.ts` |
| Open or drop a file, download results | shipped | — | `lib/useOpenFile.ts`, `lib/downloadText.ts`, `components/ui/OpenFileButton.tsx`, `components/inspector/OutputPanel.tsx` |
| Tree view, expand all | shipped | — | `components/inspector/JsonTree.tsx`, `lib/treeBuilder.ts` |
| Path explorer | shipped | — | `components/inspector/JsonPaths.tsx`, `lib/jsonToPaths.ts` |
| TypeScript generator | shipped | — | `components/inspector/TsTypesView.tsx`, `lib/jsonToTs.ts` |
| JSON Schema (draft 2020-12) | shipped | — | `components/inspector/SchemaView.tsx`, `lib/jsonToSchema.ts` |
| JSON comparison: filters, highlighting, fullscreen | shipped | — | `components/compare/JsonCompare.tsx`, `components/compare/JsonCompareInput.tsx`, `lib/useJsonComparison.ts`, `lib/compareDraft.ts`, `lib/jsonCompare.ts`, `lib/alignSequences.ts`, `lib/jsonDocument.ts`, `lib/useJsonCompareHighlight.ts` |
| Search with previous / next | shipped | — | `lib/useJsonSearch.ts`, `components/ui/JsonSearchBar.tsx` |
| Input saved between visits | shipped | — | `lib/savedText.ts` |
| Light / dark theme | shipped | — | `components/ui/ThemeProvider.tsx`, `lib/savedText.ts` |
| Keyboard and screen reader support, checked by axe | shipped | — | `e2e/accessibility.spec.ts`, `components/ui/FullscreenDialog.tsx`, `components/ui/JsonStatus.tsx`, `components/ui/Tabs.tsx` |
| Legal and contact pages | shipped | — | `app/privacy-policy/page.tsx`, `app/cookie-policy/page.tsx` |
| SEO metadata and share image | shipped | — | `lib/siteUrl.ts`, `app/layout.tsx`, `app/opengraph-image.tsx`, `components/seo/StructuredData.tsx` |
| Analytics with opt-in consent | shipped | — | `lib/analyticsConsent.ts`, `components/analytics/GoogleAnalytics.tsx`, `components/analytics/CookieConsent.tsx`, `components/analytics/CookieSettingsButton.tsx` |

## Known defects

The nine found at adoption and in phase 2 slice 1 were fixed in slice 2, each with a test or a browser check.

Duplicate keys: kept, highlighted and listed with all their values in compare; "Format" asks before it removes them
(`lib/useFormatWarning.ts`, `components/ui/FormatWarning.tsx`).

Known limits:
- a moved array item is reported as one removal and one addition;
- in arrays of thousands of items that are mostly repeated values, items are compared by position;
- types and schema say `number` for every number, including integers too large for JavaScript.

Fixed in slice 3: an invalid compare draft is now kept when switching modes, formatted inspector text is saved,
and full or blocked storage no longer breaks typing.
