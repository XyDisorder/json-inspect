# Phase 2 — Converge Shipjaw architecture practices

**Status:** done
**Depends on:** phase 1
**Demonstrable to a non-dev?** partly (slice 2 fixes visible defects)

## Challenge (required before in-progress)
- **Report:** `built-in 2026-12-26` (light self-check, covers slice 1 only: additive, no product code). Slice 3 changes state and storage: run a full pass first.
- **Slice 2:** `built-in 2026-12-28` (light self-check: single-user, reversible, no storage format change). Biggest risk: finding array lines multiplies the old per-line, per-diff rescans and freezes large documents. Handled by building the line index once.
- **Slice 3:** `built-in 2026-12-28` (full pass, done by the author without a second agent)
  - Data: opening Compare rewrote storage from a stale copy, losing invalid drafts → change: one owner for the text.
  - Product: always reformatting would undo Enter inside valid JSON → change: reformat only when content changes, tested.
  - Tech: storage could throw and break the page → change: failures are caught; keys unchanged and tested.
  - Pragmatism: live sync between tabs would overwrite typing → rejected. Duplicate-key highlighting → deferred.
- **Slice 4:** `built-in 2026-12-28` (light self-check: single-user, reversible, theme key unchanged). Biggest risk: the theme provider used to remount the whole page at load, which hid stale state. Handled: tree nodes are collapsed unless opened, checked in the browser with a saved document.
- **Slice 5:** `built-in 2026-12-28` (light self-check: no behavior or storage change). Biggest risk: deleting something still used. Handled: no import found by search, then typecheck and build.
- **Slice 6:** `built-in 2026-12-28` (light self-check: tests and types only). Biggest risk: tests that pass whatever happens. Handled: both fail when saving is broken or the page throws. An axe check is left out: it would open accessibility work, listed as a gap instead.
- **Verdict:** proceed
- **Biggest risk:** tests that lock in today's bugs as correct. Handled with `it.fails`: each known defect asserts the right behavior and is expected to fail until fixed.

## Goal
Protect the JSON logic with tests, fix its known defects, then separate state and storage from
the UI. Adapted to a client-only app: no `server/` tree, repositories or composition root.

## User can… (business DoD)
- [x] Generate TypeScript that compiles and covers every array item
- [x] Compare arrays without false differences
- [x] Do everything else exactly as before, with saved input preserved

## Out of scope
- Rewrite, moving everything under `src/`, renaming routes or localStorage keys

## Architecture gaps
Source of truth: the gaps table in `knowledge-base/architecture.md`.

## Slices, in order
1. **P0 — Characterization tests.** Done 2026-12-26, merged to `main` (a4389cf) 2026-12-28. Vitest, `pnpm test`, 41 tests next to the code in `lib/`.
2. **P0 — Fix known defects.** Done 2026-12-28, merged to `main` (6681a79). All nine fixed; 60 tests, no `it.fails` left.
3. **P1 — Extract page logic.** Done 2026-12-28 merged to `main` (37d6cd9). Page 317 → 181 lines, 76 tests, lint errors 9 → 4.
4. **P1 — Clear the lint baseline, then add CI.** Done 2026-12-28, merged to `main` (83cc1c6); first GitHub run passed. Lint 0 errors, 0 warnings; `.github/workflows/ci.yml` runs lint, test, build, typecheck.
5. **P2 — Types and dead code.** Done 2026-12-28, merged to `main` (ac4f708). Types and `isPlainObject` in `lib/jsonValue.ts`; unused diff view, its line logic and three barrels deleted.
6. **P2 — Optional.** Done 2026-12-28 merged to `main` (7caf89d). Two Playwright tests, in CI too; four stricter TypeScript flags.

## Pre-change (behavior)
- Journeys: paste and inspect; compare two documents; return with saved input
- Existing tests: `lib/*.test.ts` cover the pure JSON logic; `e2e/golden-path.spec.ts` covers the main journeys
- Risks: hydration (storage is read after mount), cursor position while typing, highlight/scroll sync

## Verification gate
- [x] typecheck, lint, unit and e2e (slice 6)

## Done when
- [x] P0 and P1 slices are done or deferred with a reason in `decisions.md`
- [x] Gaps table updated; no regression in the core journeys
