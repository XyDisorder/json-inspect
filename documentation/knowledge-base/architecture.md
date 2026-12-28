# Architecture (current state)

> Describes the system **as it actually is today**. Update the same
> session anything here changes — edit the relevant section only.
> Paths/signatures only — never paste code blocks.

## Skill provenance
- scaffolded-with: shipjaw-build@2026.12.05b
- adopted-with: shipjaw-adopt@2026.12.05b — docs + contract; code pre-existed

## Stack
- Frontend: Next.js 16.5.3, React 19.2.3, TypeScript 5.9, App Router, React Compiler enabled
- Styling: Tailwind CSS 3.4, class-based dark mode
- API / data layer / auth: none
- Persistence: browser localStorage only
- Package manager: pnpm, single app
- Validation: `JSON.parse` + casts; no zod
- Testing: Vitest on the pure logic (`lib/*.test.ts`); Playwright golden path on the production build (`e2e/golden-path.spec.ts`, `pnpm e2e`), run in the installed Chrome. No component tests. CI: GitHub Actions (`.github/workflows/ci.yml`), actions pinned to commits. It does not block the Netlify deploy
- Analytics: Google Analytics, loaded only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set **and** the visitor accepts; consent state in `lib/analyticsConsent.ts`
- Deploy: Netlify, according to the root security notes; no config file in the repo

## Folder layout
```
app/
app/fieldlens/
components/analytics/
components/compare/
components/inspector/
components/seo/
components/ui/
lib/
styles/
```
- `app/page.tsx` redirects to `/fieldlens`, the whole tool. Other routes are static legal/contact pages.
- `lib/` holds the JSON types (`lib/jsonValue.ts`) and logic, saved input and theme (`lib/savedText.ts`) and four React hooks (`lib/useJsonInspector.ts`, `lib/useJsonComparison.ts`, `lib/useJsonSearch.ts`, `lib/useJsonCompareHighlight.ts`).
- `bin/`, `homebrew/`, `scripts/` are empty.

## Layering
- `components/` and `app/` import from `lib/`; `lib/` never imports from them.
- JSON modules in `lib/` are pure (no React, network or storage); only hooks, `lib/savedText.ts` and `lib/analyticsConsent.ts` touch the browser.
- `app/fieldlens/page.tsx` renders and keeps only view choices (mode, layout, tab, search). Input text has one owner, `lib/savedText.ts`; JSON, errors and diffs are derived from it in the two page hooks.

## Security
- No server-side user input, secrets, middleware, Server Actions or Route Handlers in the source.
- No security headers in `next.config.ts`.
- `dangerouslySetInnerHTML` is used for the GA snippet and JSON-LD only, never for user JSON.
- `pnpm audit` after the 2026-12-26 upgrade: no known vulnerabilities (62 in production before).

## Gate baseline (at adoption, 2026-12-26)
- Typecheck: clean.
- Lint: **fails, pre-existing** — 10 errors, 7 warnings. Not a regression from adoption.
  - `react-hooks/set-state-in-effect` ×4, `no-explicit-any` ×4, `react-hooks/immutability` ×1, `react-hooks/refs` ×1
- After the analytics fix the same day: 8 errors, 7 warnings (two `no-explicit-any` removed).
- After the Next.js 16.5.3 upgrade: 11 errors, 6 warnings. The 3 extra are the same `set-state-in-effect` rule, now stricter, on unchanged code.
- After phase 2 slice 2 (2026-12-28): 9 errors, 6 warnings (two `no-explicit-any` removed).
- After phase 2 slice 3 (2026-12-28): 4 errors, 3 warnings, in `components/inspector/JsonTree.tsx`, `components/ui/ThemeProvider.tsx` and `lib/useJsonSearch.ts` (errors).
- After phase 2 slice 4 (2026-12-28): clean; `pnpm lint` now also fails on warnings.
- Unit: `pnpm test` — 82 pass, no expected failures (2026-12-28). E2e: `pnpm e2e` — 2 pass.
- Strict flags enabled on top of `strict` (phase 2 slice 6): `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`.

## Notable deviations / convention owner
- The current layout is canonical until converged. There is no clean-arch tree today.
- Composition root, ports for data access, thin Server Actions and HTTP error mapping
  **do not apply**: the app has no server code. Do not create empty `server/` folders.
- Product name is JsonInspect; the repo is `jsonbuddy`, the route is `/fieldlens`,
  and the GitHub repo is `json-inspect` (formerly `json-lens`).
- `.cursor/` is gitignored, so the Shipjaw Cursor rule is local only. `AGENTS.md` is the committed contract.

## Shipjaw practice gaps
| Gap | Evidence | Priority | Status |
|---|---|---|---|
| Next.js has known critical advisories | `package.json` | P0 | done |
| No tests on the core JSON logic | `lib/*.test.ts` | P0 | done |
| Page mixes storage, parsing, diff merging and UI | now 181 lines, rendering only | P1 | done |
| Storage access and parsing duplicated across UI | `lib/savedText.ts`, `lib/jsonValidator.ts` | P1 | done |
| Lint baseline fails; no CI | `.github/workflows/ci.yml` | P1 | done |
| Two lockfiles; npm's pins Next 16.0.5 / React 19.2.0 | npm lockfile removed | P1 | done |
| Shared JSON types live in a feature module; `isPlainObject` copied in 5 files | now defined once in `lib/jsonValue.ts` | P2 | done |
| Unused modules | side-by-side diff view removed | P2 | done |
| Component barrels that nothing imports | removed; import components by file | P2 | done |
| JSON text areas have no accessible label; no axe check | `components/inspector/JsonInput.tsx`, `components/compare/JsonCompareTextarea.tsx` | P2 | open (not planned) |
| Site URL fallback repeated | now defined once in `lib/siteUrl.ts` | P2 | done |
