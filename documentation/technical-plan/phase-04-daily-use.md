# Phase 4 — Daily use and exact results

**Status:** in-progress
**Depends on:** phase 3
**Demonstrable to a non-dev?** yes

## User can…
- [ ] Open a `.json` file (button or drop), download each result, expand the whole tree
- [ ] Get a standard JSON Schema that describes array items once
- [ ] Compare arrays and see an inserted item as one addition
- [ ] Trust large numbers in compare, Format and the tree

## Out of scope
- Sending files anywhere; editing the tree; detecting moved items; validating a document against a schema

## Challenge
- **Report:** `built-in 2026-12-29` (light self-check: single user, no new stored data, reversible)
- **Verdict:** proceed
- **Biggest risk:** the comparison core is rewritten. Handled: existing cases stay as tests, and one reading of the text now
  gives numbers, duplicate keys and lines, instead of three functions that could disagree.
- **Plan changes:** "Expand all" stops at 2,000 nodes and files at 20 MB, so a large document cannot freeze the page.

## Slices (owner's order)
1. Open, download, expand
2. JSON Schema 2020-12
3. Array alignment
4. Exact numbers

## Done when
- [ ] Gate passes, axe included; every slice has tests
