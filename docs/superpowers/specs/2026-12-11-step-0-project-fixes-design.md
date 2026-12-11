# Step 0: Project Fixes Design

**Status:** Proposed; awaiting approval before implementation.

## Intent

Address the concrete functional, build, PWA, accessibility, testing, and maintainability issues from the repository audit as a local-first quality pass for this private self-built app.

## Goals

- Make `typecheck`, `lint`, tests, and production build work with the vendored Superpowers files present.
- Fix reproducible UI/state bugs: calendar gestures, undo scope, filtered streak calculations, local date parsing, predictive back, install prompting, and manifest shortcuts.
- Improve PWA offline caching and keep unrelated origin caches intact.
- Make custom settings controls keyboard-accessible and remove misleading health copy.
- Add repeatable app tests and CI; extract shared behavior where needed to reduce drift.
- Keep current data local and compatible with existing `daily-tracker-v1` records.

## Non-goals / explicit scope boundary

- No authentication, encryption, cloud sync, or security-hardening project.
- Per the user's choice, **do not change the note Markdown renderer or address its security-classified finding in this pass**.
- Do not change the existing streak calculation policy (slips count in the current run and one unmarked day is bridged); improve copy to explain it instead.
- Do not add a full translation system or a new onboarding flow. Remove or simplify the unused onboarding flag, and use the user's locale for date presentation where practical.
- Do not replace the existing app architecture or make a broad visual redesign.

## Current-state constraints

- Next.js App Router, React 19, TypeScript, Tailwind v4, Zustand persistence.
- Browser-only localStorage persistence and no app test runner today.
- Superpowers is vendored at `plug-ins/superpowers`; its example TypeScript files must not be typechecked as app code and its harness files must not be linted as app code.
- Preserve existing local data and app behavior unless a listed defect requires a targeted change.

## Approaches considered

1. **Targeted local-first hardening (recommended):** fix each confirmed behavior/tooling defect, add a focused test runner and CI, extract shared import/export and date/stat behavior only where it removes duplication, retain data semantics and dependencies where practical. This addresses the reported failures with limited migration risk.
2. **Broader product/security expansion:** add encryption/sync, full localization/onboarding, and restructure the large UI/stat modules. This adds decisions and failure modes not needed to correct the reported issues, and conflicts with the user's private-use/no-security direction.

The recommended approach is option 1 because the user asked for the audit findings to be fixed while keeping the app a private, self-built, local-first project.

## Proposed work areas

1. **Build/test baseline:** exclude vendored plugin content from app TypeScript/ESLint; add a test runner, app regression tests, and CI for install, typecheck, lint, tests, and build.
2. **Data behavior:** make undo restore only the mark it describes; keep unrelated note/rating edits; share backup parsing/download UI logic and report parse/read failures consistently without adding a security-focused import-hardening layer.
3. **Calendar and navigation:** replace competing click/double-click/long-press timers with deterministic, cleaned-up interaction handling; fix predictive-back stale state; parse PWA shortcut parameters on startup.
4. **Stats and date correctness:** calculate lifetime streak values from all records while applying selected windows only to windowed metrics; parse date keys in local time; use locale-aware display formatting; preserve current streak policy and explain it in labels/help.
5. **PWA behavior:** only cache successful navigations, keep cache writes alive for the fetch event, scope cache cleanup to Steady-owned cache names, and make query-string navigation fall back to the app shell offline. Make the install affordance match the platform's actual install capability.
6. **Accessibility and copy:** implement settings toggles as keyboard-operable controls, qualify/remove unsupported fixed recovery-window and time-saved claims, and retain the existing reduced-motion behavior.
7. **Focused maintainability/documentation:** extract shared backup/date helpers and split only modules directly touched where the split improves testability; align README claims with actual local/offline behavior without adding a privacy/security feature.

## Acceptance criteria

- App `typecheck` and production build pass with `plug-ins/superpowers` present.
- App lint completes without configuration errors; app-owned warnings introduced by touched code are resolved.
- Automated tests cover date parsing across local time zones, streak/filter behavior, store undo behavior, calendar tap/long-press/double-click behavior, shortcut query handling, and import parse failures.
- PWA tests/checks cover successful-response caching, query-string offline fallback, and preserving unrelated caches.
- Settings switches are keyboard reachable and operable; install prompt is not shown as actionable when no install mechanism exists.
- Existing localStorage records continue to hydrate without a schema migration.
- No authentication, encryption, cloud sync, security infrastructure, or Markdown-renderer changes are added.

## Open implementation choices

- Prefer the Node test runner with a small TypeScript loader if it can cover the pure application logic cleanly; otherwise use Vitest. Avoid adding a full browser automation stack unless the gesture behavior cannot be verified with focused component tests.
- Keep larger CSS/UI decomposition bounded to the files/functions touched by this pass; do not do a mechanical project-wide rewrite.
