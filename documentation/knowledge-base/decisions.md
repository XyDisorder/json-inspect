# Decisions log (active only)

> Short-form ADR. One line per field. Mark `Status: superseded` and move
> the entry into `decisions-archive.md` immediately.

## 2026-12-29 — Compare reads the text, not parsed values
**Context:** JSON.parse rounds large numbers and drops repeated keys; three functions rebuilt what it lost and could disagree.
**Decision:** `lib/jsonDocument.ts` reads the text once; compare, Format and the tree use it. Numbers are equal when their exact value is (`1.0` = `1`).
**Constraint:** array items are matched by equal content, then by `id`, `_id`, `uuid`, `key` or `name`, then by position.
**Alternatives:** a big-number library or JSON.parse source access (not in every browser); comparing arrays by position (one insertion marked every item).
**Challenge:** light self-check, phase 4.
**Status:** active

## 2026-12-29 — The Schema view is a standard JSON Schema
**Context:** the previous format was specific to this site and described every array item separately.
**Decision:** draft 2020-12; a key is required when every sample has it; numbers are always `number`, since one sample cannot prove "integer".
**Alternatives:** keep both formats — rejected, nothing used the old one.
**Challenge:** light self-check, phase 4.
**Status:** active

## 2026-12-28 — Saved input has a single owner
**Context:** page and editors each kept a copy of the text, so a stale copy could overwrite a saved draft.
**Decision:** `lib/savedText.ts` owns the text (memory first, then localStorage); JSON, errors and diffs are derived. Tabs do not sync while the tool is open.
**Constraint:** valid compare text is reformatted only when its content changes, otherwise Enter would be undone, and never automatically when it has a duplicate key, which would be lost. Never rename the keys.
**Alternatives:** keep copies synced by effects (source of the bug); a state library (not needed for three texts).
**Challenge:** full pass, phase 2 slice 3.
**Status:** active

## 2026-12-28 — Public statements settled with the owner
**Context:** owner delegated the license name, does not own `@jsoninspect` on X and does not know the GA retention setting.
**Decision:** MIT, copyright XyDisorder (the name the site already publishes); X account removed; the policy states 14 months, the longest a standard GA4 property allows, so it holds for either setting.
**Alternatives:** full legal name in LICENSE — left to the owner, since it is public.
**Challenge:** n/a.
**Status:** active

## 2026-12-28 — One generated type per place in the JSON
**Context:** array items with different shapes lost fields.
**Decision:** objects found at the same place merge into one type; a key missing from some is optional. Colliding names get a number (`RootAB2`).
**Alternatives:** a union of one type per shape — exact, but unreadable on real API data; the README already promised optional fields.
**Challenge:** light self-check, phase 2 slice 2.
**Status:** active

## 2026-12-26 — Known defects are `it.fails` tests
**Context:** characterization tests could freeze existing bugs as expected behavior.
**Decision:** assert the correct behavior under `it.fails`; fixing the bug makes the test fail until it becomes a normal `it`.
**Alternatives:** assert the buggy output (misleading); skip the tests (nothing would notice a fix).
**Challenge:** light self-check, phase 2.
**Status:** active

## 2026-12-26 — Keep Google Analytics, opt-in only
**Context:** policies denied using analytics while GA set cookies on every visit without consent.
**Decision:** keep GA; load nothing from Google until the visitor accepts; refusing is as easy as accepting; ad signals off.
**Constraint:** never set `page_path` in the GA config. In-app page views rely on GA4 enhanced measurement ("browser history events") staying on.
**Alternatives:** remove GA (owner declined); Consent Mode pings before consent (rejected, still contacts Google).
**Challenge:** not run separately; choice made by the owner.
**Status:** active

## 2026-12-26 — Adopted Shipjaw contract
**Context:** existing app had no knowledge base or continuation contract.
**Decision:** adopted Shipjaw contract; architecture convergence planned, not executed at adopt.
**Alternatives:** re-scaffold — rejected, the app works and its core logic is already pure.
**Challenge:** pending, before phase 1 and phase 2 start.
**Status:** active

## 2026-12-26 — Security upgrade comes before convergence
**Context:** audit reports critical Next.js advisories; real exposure has not been triaged.
**Decision:** phase 1 upgrades dependencies and corrects public claims; phase 2 converges structure.
**Alternatives:** converge first — rejected, it would leave a public site on a flagged version.
**Challenge:** pending.
**Status:** active

## 2025-11-27 — Client-only processing (recorded at adoption)
**Context:** users paste potentially sensitive JSON.
**Decision:** no backend or external JSON processing; no third-party JSON tree library.
**Alternatives:** not recorded; source is the README and local Cursor rules.
**Challenge:** n/a, pre-existing.
**Status:** active
