# Changelog (most recent first)

> Once this passes ~50 entries, move the oldest half into
> `changelog-archive.md` (create it if missing).

## 2026-12-29
- Open or drop a file (20 MB maximum), download the input and each result, expand or collapse the whole tree.
- Schema view replaced by a standard JSON Schema (draft 2020-12).
- Compare aligns arrays: one inserted item is one addition. Added and removed objects are highlighted in full.
- Large numbers are no longer rounded in compare, Format and the tree.

## 2026-12-28
- "Format" asks before it removes duplicate keys, in the inspector and in compare.
- Compare: the Differences list shows duplicate keys with all their values; it now uses the same source as the highlighting.
- Compare: a duplicate key is highlighted even when its final value is unchanged, and pasting one no longer drops it.
- Accessibility: named text areas, announced validity, keyboard tabs, fullscreen as a modal dialog, states on toggles,
  readable contrast in both themes (legal and contact pages were almost invisible in light theme), landmarks and headings.
  Fullscreen inspector now shows syntax errors; long values in the difference list wrap. axe and keyboard tests in CI.
- Phase 1 closed: the owner found no secret variable in Netlify.
- Phase 2 closed. Phase 1: owner checked Netlify deploys and Google; only the Netlify secret variables remain to check.
- Shipjaw docs and `AGENTS.md` committed to the public repository, with the owner's agreement.
- Added two Playwright tests (inspect, compare, reload) to the project and to CI; enabled four stricter TypeScript flags.
- JSON types and `isPlainObject` moved to `lib/jsonValue.ts` (five copies removed). Deleted the unused side-by-side
  diff view, its line logic and three unused component barrels. No behavior change.
- Lint baseline cleared (4 errors, 3 warnings) and CI added. The page no longer remounts at load for the theme;
  blocked storage no longer breaks it. Removed the unused `formatJson`.
- Page logic extracted: saved input in one module, inspector and comparison state in two hooks, diff merging in a pure function.
  Also fixed: invalid compare drafts lost on mode switch, formatted inspector text not saved, full or blocked storage.
- Added the MIT `LICENSE`, removed the X account from metadata, stated Google Analytics retention in the privacy policy.
- Fixed nine defects: dotted keys in the tree, three in the type generator, compare highlighting inside arrays,
  false array differences, comparison of `null`/`0`/`false`/`""` roots, cleared compare text coming back.
- Compare highlighting builds its line index once instead of once per line and difference.

## 2026-12-26
- Added Vitest and 41 tests for the JSON logic; found three more defects (dotted keys, two in line highlighting).
- Fixed metadata: share image, icons, structured data, legal dates, GitHub links; favicon cut from 1.4 MB to 7 KB.
- Upgraded Next.js 16.0.10 → 16.5.3, refreshed the lockfile (0 known vulnerabilities), removed `package-lock.json`.
- Adopted Shipjaw: documentation, `AGENTS.md`, local Cursor rule, phases 1 and 2 planned.
- Added a `typecheck` script to `package.json`.
- Default site URL corrected to `jsoninspect.com` and defined once.
- Fixed Google Analytics attributing every in-app page view to the first page visited.
- Added a cookie banner and footer setting; analytics is now opt-in. Privacy and cookie policies, footer and structured data updated.

## Before adoption (from git history)
- 2025-12-20 — React 19.2.3.
- 2025-12-19 — Next.js 16.0.10 ("fix react hack critical").
- 2025-12-09 — Next.js 16.0.8; search added to comparison; README updated.
- 2025-11-27 — project created on Next.js 16.0.5 / React 19.2.0.
