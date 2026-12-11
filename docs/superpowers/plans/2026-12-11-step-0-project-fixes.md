# Step 0 Project Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Fix the confirmed functional, PWA, accessibility, and tooling issues from the audit while preserving Steady's local-first data model and existing streak policy.

**Architecture:** Add Vitest for pure logic and focused UI tests; keep application code under `src/`, with small shared modules for backup file parsing and startup intent. Make targeted store/component/service-worker changes and keep the existing responsive product architecture intact. Exclude vendored Superpowers runtime/examples from app typecheck and lint.

**Tech Stack:** Next.js 16, React 19, TypeScript, Zustand, Vitest, Testing Library, jsdom, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-11-step-0-project-fixes-design.md`

## Global Constraints

- No authentication, encryption, cloud sync, or security-hardening feature.
- Do not modify `src/lib/tracker/markdown.ts` or its rendering sinks in this pass.
- Preserve persisted key `daily-tracker-v1` and all existing record values; do not require a storage migration.
- Preserve streak math: states 1 and 2 count in a run, with the existing one-unmarked-day bridge.
- Keep the visual language and existing reduced-motion support; do not add a full i18n or onboarding product.
- Exclude `plug-ins/superpowers/**` from app lint/typecheck without removing the vendored files.

## Review Focus

- An undo after a later note/rating edit must not erase that newer edit.
- Streak values shown in all/90d/30d modes must remain lifetime values, while windowed cards must still use the selected range.
- Calendar single/double/long interactions must not double-mark, unexpectedly select, or leave timers active after unmount.
- Local date keys must not shift by one day in negative UTC offsets or across DST transitions.
- Query-string startup state must not be overwritten by saved `defaultView`.
- Offline requests must never cache an error response, must preserve other origin caches, and must serve the app shell for supported query shortcuts.
- Invalid JSON/read errors must not report a successful import.

---

### Task 1: Test and tooling baseline

**Files:**
- Modify: `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`
- Create: `vitest.config.ts`, `tests/setup.ts`, `.github/workflows/ci.yml`
- Test: `tests/smoke.test.ts`

**Interfaces:**
- Produces: `npm test` runs Vitest once; `npm run test:watch` starts watch mode; `npm run typecheck`, `npm run lint`, and `npm run build` operate on app code, not vendored plugin fixtures.

- [x] **Step 1: Add a failing smoke test**

Create `tests/smoke.test.ts` with one imported pure app helper (for example `formatDateStr`) and one exact expected value. Add a Vitest config using `tests/setup.ts`, jsdom by default for UI tests, and explicit Vitest imports rather than globals.

- [x] **Step 2: Run `npm test -- --run tests/smoke.test.ts`**

Expected: FAIL because the `test` script and Vitest config are not installed.

- [x] **Step 3: Add Vitest and Testing Library dependencies**

Install `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, and `@testing-library/jest-dom`. Add scripts `test` (`vitest run`) and `test:watch` (`vitest`). Exclude `plug-ins/superpowers/**` in TypeScript and as a global ESLint ignore.

- [x] **Step 4: Run `npm test -- --run tests/smoke.test.ts`**

Expected: PASS. Then run `npm run typecheck` and `npm run lint`; the missing vendored-module and vendor lint configuration failures must be gone. Record any remaining app lint warnings for Task 7.

- [x] **Step 5: Add CI workflow**

Use Node 22 (the repository's `.nvmrc`), `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` in `.github/workflows/ci.yml`.

---

### Task 2: Undo and backup action correctness

**Files:**
- Modify: `src/lib/store.ts`, `src/components/tracker/stats-view.tsx`, `src/components/tracker/sheets/settings-sheet.tsx`, `src/components/tracker/desktop-workspace.tsx`
- Create: `src/lib/tracker/backup.ts`, `tests/store.test.ts`, `tests/backup.test.ts`

**Interfaces:**
- `UndoSnapshot = { date: string; previousState: DayState | undefined }` represents a mark edit only.
- Export `BackupPayload` as the optional fields accepted by `importData` plus optional `version` and `exportedAt`; parsing only checks JSON syntax and that the top-level value is a non-array object, not deep schema/security hardening.
- Shared `createBackupJson(data, exportedAt)` serializes the current export format with `version: 2` and `exportedAt`.

- [x] **Step 1: Write failing store tests**

Test that setting/clearing a day records only that date's prior state; restoring the snapshot restores that mark; and a note/rating changed after the mark survives undo. Also test no-op restore when there is no snapshot.

- [x] **Step 2: Run `npm test -- --run tests/store.test.ts`**

Expected: the unrelated note/rating preservation case fails against the current whole-record snapshot behavior.

- [x] **Step 3: Implement mark-scoped undo**

Change the snapshot type and set/clear/cycle actions. Restore only the recorded entry key and clear the snapshot. Change visible labels and toast copy from “last change” to “last mark” where they describe this operation.

- [x] **Step 4: Run `npm test -- --run tests/store.test.ts`**

Expected: PASS, including preservation of later notes/ratings.

- [x] **Step 5: Write failing backup helper tests**

Test a valid version-2 export round trip, invalid JSON rejection, and rejection of a top-level primitive/array. Do not test or add deep field validation in this pass.

- [x] **Step 6: Run `npm test -- --run tests/backup.test.ts`**

Expected: FAIL because the shared backup helpers do not exist.

- [x] **Step 7: Implement and use shared backup helpers**

Create `backup.ts`; use it in Stats, Settings, and Desktop Data Shelf for serialization and parsing. Ensure FileReader error paths show failure rather than success and always reset the file input so the same file can be selected again.

- [x] **Step 8: Run `npm test -- --run tests/backup.test.ts` and `npm test`**

Expected: PASS.

---

### Task 3: Local dates, global streak metrics, and copy

**Files:**
- Modify: `src/lib/tracker/dates.ts`, `src/lib/tracker/stats.ts`, `src/components/tracker/today-view.tsx`, `src/components/tracker/today-panel.tsx`, `src/components/tracker/stats-view.tsx`, `src/components/tracker/desktop-workspace.tsx`
- Create: `tests/dates.test.ts`, `tests/stats.test.ts`

**Interfaces:**
- Use `parseDateStr` or a local-date helper whenever reading a stored `YYYY-MM-DD` key; keep key serialization unchanged.
- Stats component props distinguish lifetime values from selected-window summaries; no persisted schema change.

- [x] **Step 1: Write failing date tests**

Cover leap day validity, invalid day/month rejection, round-trip formatting, and local date arithmetic using dates created from local components. Include subprocess runs under `TZ=America/Los_Angeles` and `TZ=Pacific/Kiritimati` for the helper that checks slip eligibility from a date key.

- [x] **Step 2: Run `npm test -- --run tests/dates.test.ts`**

Expected: the west-of-UTC slip-window regression fails against `new Date(todayStr)`.

- [x] **Step 3: Replace UTC string parsing in Today view**

Use local helpers to construct the date window and format its keys. Add locale-aware display formatters without changing the stored date format.

- [x] **Step 4: Run date tests**

Expected: PASS in both timezone subprocesses.

- [x] **Step 5: Write failing Stats window tests**

Use fixtures with a streak longer than 30 days whose start predates the selected window. Assert the current/best values stay lifetime values while windowed counts/trends use only the chosen range.

- [x] **Step 6: Run `npm test -- --run tests/stats.test.ts`**

Expected: FAIL because Stats currently calculates all displayed values from the filtered entries.

- [x] **Step 7: Separate lifetime and windowed calculations**

Calculate lifetime stats from all entries; calculate range summaries from windowed entries. Update only components that are intended to vary by range. Preserve the streak algorithm exactly.

- [x] **Step 8: Update labels and health copy**

Change “days clean” labels that display this slip-inclusive run to a truthful “current run”/“recovery run” label with concise explanatory copy. Replace fixed “dopamine reset” statements and the unsupported time-saved claim with non-clinical, clearly illustrative language.

- [x] **Step 9: Run `npm test -- --run tests/stats.test.ts` and `npm test`**

Expected: PASS.

---

### Task 4: Calendar interactions, startup routes, and install prompt

**Files:**
- Modify: `src/components/tracker/calendar-view.tsx`, `src/app/page.tsx`, `src/components/tracker/use-install-prompt.ts`
- Create: `src/lib/tracker/startup-intent.ts`, `src/components/tracker/use-calendar-cell-interaction.ts`, `tests/calendar-interaction.test.tsx`, `tests/startup-intent.test.ts`, `tests/install-prompt.test.tsx`

**Interfaces:**
- `getStartupIntent(search: string): { view?: AppView; action?: 'mark' } | null` parses supported manifest shortcuts only.
- Calendar interaction hook accepts date and callbacks for mark, note, and selection; one tap marks, two taps on the same date within 300 ms opens the note, and a 500 ms pointer hold selects without marking.

- [x] **Step 1: Write failing startup-intent tests**

Cover `?view=calendar`, `?view=stats`, `?action=mark`, unknown values, and empty search. Run `npm test -- --run tests/startup-intent.test.ts`; expect missing-module failure.

- [x] **Step 2: Implement pure startup-intent parsing**

Add the helper and keep unsupported values ignored.

- [x] **Step 3: Integrate shortcut handling into app initialization**

Give explicit shortcut intent precedence over saved `defaultView`; handle `action=mark` by opening today's note; consume the query after applying intent to avoid replay on refresh. Add a UI-level test proving saved default view does not override a shortcut.

- [x] **Step 4: Run startup-intent tests**

Expected: PASS.

- [x] **Step 5: Write failing calendar interaction tests**

Use fake timers and real callback assertions for single tap, double tap, long press, future-date rejection, and unmount cleanup. Run the test; expect current timer behavior to fail at least the single-tap/long-press separation case.

- [x] **Step 6: Implement deterministic calendar interactions**

Move pointer hold and tap/double-tap timers into the focused hook. Handle keyboard-generated clicks, suppress the click following a long press, clear timers on pointer cancel/unmount, and wire CalendarView through the hook.

- [x] **Step 7: Run calendar interaction tests**

Expected: PASS with no leaked timers.

- [x] **Step 8: Write failing install-prompt tests**

Cover supported `beforeinstallprompt` (delayed until available), dismissed state, standalone mode, and unsupported browsers. Confirm no actionable install button is shown without a prompt; provide platform-appropriate install help instead.

- [x] **Step 9: Implement install affordance state**

Initialize hidden; show the install action only when the deferred event exists. For unsupported browsers, show non-actionable guidance or no banner; retain dismissal behavior and guard storage access failures without crashing.

- [x] **Step 10: Run install tests and full test suite**

Expected: PASS.

---

### Task 5: Service worker cache behavior

**Files:**
- Modify: `public/sw.js`
- Create: `tests/service-worker.test.ts`

**Interfaces:**
- Keep current cache-first/network-first strategy except for success-only writes, app-owned cache cleanup, and app-shell fallback for same-origin query navigations.
- The worker owns caches with a `steady-` prefix; it must not delete unrelated caches.

- [x] **Step 1: Write failing service-worker tests**

Evaluate `public/sw.js` in a Node VM with minimal fake `self`, `caches`, and fetch event objects. Test activation preserving an unrelated cache, navigation HTTP 500 not being cached, successful cache writes being awaited via `waitUntil`, and offline `/?view=calendar` falling back to cached `/` before `/offline.html`.

- [x] **Step 2: Run `npm test -- --run tests/service-worker.test.ts`**

Expected: FAIL on the current global cache deletion, error caching, unawaited write, or query fallback.

- [x] **Step 3: Implement scoped, reliable cache behavior**

Prefix new cache versions with `steady-`; delete only obsolete `steady-` caches; cache successful navigation responses only; connect writes to event lifetime; normalize same-origin navigation fallback to the app shell while retaining the original request for network-first behavior.

- [x] **Step 4: Run service worker tests and full test suite**

Expected: PASS.

---

### Task 6: Accessibility, metadata, and focused extraction

**Files:**
- Modify: `src/components/tracker/sheets/settings-sheet.tsx`, `src/components/tracker/sheets/poster-sheet.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `README.md`, `src/app/page.tsx`, `src/lib/store.ts`
- Create: `src/lib/tracker/metadata.ts`, `tests/settings-accessibility.test.tsx`, `tests/metadata.test.ts`

**Interfaces:**
- Setting controls use native keyboard-operable buttons/inputs with correct `role="switch"`, `aria-checked`, and accessible names.
- `getMetadataBase(siteUrl?: string, vercelProductionUrl?: string): URL | undefined` returns a configured public URL or `undefined`, never a localhost production base.
- Date UI remains localized through `Intl`; non-date UI remains English in this scope.

- [x] **Step 1: Write failing switch accessibility tests**

Render settings, tab to a toggle, activate with Space/Enter, and assert its checked state changes with accessible name and role.

- [x] **Step 2: Implement accessible settings/poster toggles**

Replace clickable non-semantic `div` controls with button-backed switches. Preserve visual style and connect each control to its existing state setter.

- [x] **Step 3: Run accessibility component tests**

Expected: PASS.

- [x] **Step 4: Write failing metadata tests**

Test that an explicit site URL is used, a Vercel production URL is converted to HTTPS, and missing URLs produce `undefined` rather than localhost. Run `npm test -- --run tests/metadata.test.ts`; expect a missing-module failure.

- [x] **Step 5: Implement metadata base selection and apply scoped CSS transitions**

Add `getMetadataBase` and use it in the root layout. Limit global border-radius transitions to interactive/shape-changing controls instead of every element.

- [x] **Step 6: Remove dead onboarding state and clarify documentation**

Remove the unused `onboardingComplete` write/setting path without deleting persisted user data. Update README to state localStorage is browser-local, backups are manual, and Google Fonts are fetched at runtime; clarify the offline prerequisites and keep install/setup instructions accurate.

- [x] **Step 7: Extract only touched oversized responsibilities**

Keep the shared backup helpers focused and move startup intent/date helpers to their own modules as planned. Avoid broad mechanical splitting of the large view files; move a component only when its independent test or shared use justifies it.

- [x] **Step 8: Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`**

Expected: all commands pass; no newly introduced warning or error.

---

### Task 7: Clear existing app lint warnings and final CI verification

**Files:**
- Modify: app-owned files reported by `npx eslint src` (including `src/app/page.tsx`, calendar views, `more-view.tsx`, sheet components, and poster sheet)
- Test: existing tests plus lint/build CI

- [x] **Step 1: Capture baseline warning list after vendored paths are excluded**

Run `npx eslint src` and save the exact warning set in the task notes.

- [x] **Step 2: Resolve all existing app warnings**

Remove unused imports/locals; correct hook dependencies using refs where listeners need fresh state; remove impure calls from render paths; avoid synchronous effect state resets where initializers/keyed state suffice; replace poster `any` with a keyed toggle type. Keep behavior-preserving changes covered by the tests added above.

- [x] **Step 3: Run `npx eslint src`**

Expected: zero errors and zero warnings.

- [x] **Step 4: Run final verification**

Run, in order: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `git status --short`. Expected: all pass; no generated build artifacts are tracked; only intended source, test, docs, workflow, and lockfile changes remain.

---

## Self-review

- **Spec coverage:** all approved goals are assigned to Tasks 1–7; the Markdown security finding, encryption, sync, full i18n, and onboarding flow are explicitly excluded per approved scope.
- **Step precision:** tests precede implementation for behavior changes; configuration exceptions are verified directly by scripts/build.
- **Type consistency:** backup helpers, `UndoSnapshot`, startup intent, and calendar interaction hook are named consistently across tasks.
- **Review focus:** every failure mode in the header has at least one owning task and a specific regression check.
- **Proportion:** plan is broken by concern, with focused modules rather than a rewrite of `desktop-workspace.tsx`, `stats-view.tsx`, or the full stylesheet.
