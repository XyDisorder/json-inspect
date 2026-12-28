# Phase 1 — Security upgrade and accurate public claims

**Status:** in-progress
**Depends on:** adoption complete
**Demonstrable to a non-dev?** yes

## Challenge (required before in-progress)
- **Report:** `built-in 2026-12-26` (light self-check: reversible, no data or auth)
- **Verdict:** proceed
- **Biggest risk:** no tests, so an upgrade could break the UI unnoticed. Handled with a production build and a browser pass over inspector, compare, saved input, theme and consent before merging.
- **Plan change:** React stays at 19.2.3; the advisories did not require moving it.

## Goal
Get the public site onto patched dependencies and make its public statements true.

## User can… (business DoD)
- [x] Use every existing feature exactly as before, on patched dependencies (local build)
- [x] Read privacy and cookie policies that match what the site does

## Out of scope
- Structural refactoring (phase 2), new features

## Slices, in order
1. **Upgrade dependencies** — done and deployed 2026-12-26
   - Next.js and `eslint-config-next` 16.5.3; lockfile refreshed; React unchanged at 19.2.3
   - `pnpm audit`: 0 known vulnerabilities, dev tools included
   - `package-lock.json` removed, leaving pnpm as the only lockfile; confirm in the Netlify deploy log
2. **Analytics** — done and deployed 2026-12-26
   - Owner chose to keep Google Analytics; page attribution fixed, opt-in consent added, both policies rewritten
   - Policy states 14 months, the maximum for a standard GA4 property (2026-12-28)
3. **Fix metadata** — done and deployed 2026-12-26
   - Share image generated and listed on every page; icons, favicon weight and manifest fixed
   - JSON-LD is now in the served HTML; false rating and search URL removed
   - Legal dates fixed, GitHub links point to `json-inspect`, README corrected
   - MIT LICENSE added, X account removed (2026-12-28)

## React2Shell follow-up (CVE-2025-55182)
Checks left open in the root security notes, for the owner:
- [x] Netlify deploys and members, 3–9 December 2025: checked by the owner, nothing abnormal (answer of 2026-12-28)
- [ ] Owner: look for secret variables in the Netlify site settings; replace any that existed then. The owner does not know.
  No commit has ever read one: only public `NEXT_PUBLIC_*` values and `CI`
- [x] Google Safe Browsing or Search Console "Security issues": checked by the owner, no problem mentioned (2026-12-28)
- [x] Scripts served by the live site (2026-12-28, three pages): only the site's own chunks, no iframe, no unknown domain

Exposure window: disclosed 2025-12-03, fixed for 16.0.x in 16.0.7; this repo moved from 16.0.5 to 16.0.8 on
2025-12-09. The root notes give 2025-01-09 and a window ending 2025-12-19; both are wrong. The source uses no secret.

## Verification gate
- [x] typecheck, production build, manual pass over inspector and compare
- [x] lint no worse on changed code than the baseline in `knowledge-base/architecture.md`

## Done when
- [x] No untriaged critical or high production advisory
- [x] Policies and metadata match actual behavior (slices 2 and 3)
- [ ] Netlify secret variables checked (above)
