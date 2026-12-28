# Phase 3 — Accessibility

**Status:** done
**Depends on:** phase 2
**Demonstrable to a non-dev?** yes

## Goal
Make every screen usable by keyboard and screen reader, readable in both themes, and keep it so with an axe check in CI.

## Baseline (axe, 2026-12-28)
All 6 new scans fail. Main causes: the JSON text areas have no name; on the legal and contact pages, light theme
text is almost invisible (contrast 1.48, 4.5 required); green labels and buttons are too pale in light theme (2.53);
scrollable results cannot be reached by keyboard; fullscreen does not keep the focus.

## User can…
- [x] Know which JSON area they are in, and whether its content is valid, with a screen reader
- [x] Use views, tree, filters and fullscreen with the keyboard only
- [x] Read every page in light and dark themes

## Out of scope
- Full ARIA tree pattern (arrow keys inside the tree); a manual screen reader audit; new layout or branding

## Challenge
- **Report:** `built-in 2026-12-28` (light self-check: presentation only, reversible, no stored data)
- **Verdict:** proceed
- **Biggest risk:** announcing each syntax error would talk over the user while typing, since its position changes on
  every key. Handled: only the change between valid and invalid is announced; the detail is attached to the field.
- **Plan change:** native `<dialog>` for fullscreen instead of a hand-written focus trap.

## Slices
1. Names, states and status messages (text areas, search, filters, tabs, tree)
2. Fullscreen as a modal dialog: focus kept inside, Escape, focus returned
3. Contrast, headings and landmarks on all pages
4. `e2e/accessibility.spec.ts`: axe on every screen in both themes, keyboard journeys

## Done when
- [x] axe reports no violation on any screen, both themes
- [x] Keyboard tests pass; golden path still passes
- [x] Gate passes
