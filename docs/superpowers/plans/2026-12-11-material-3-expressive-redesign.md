# Steady Material 3 Expressive Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Steady feel like one polished, distinctive Material 3 Expressive product across phone, tablet, and desktop while preserving the forest-green identity and existing local-first behavior.

**Architecture:** Refine shared theme tokens and introduce small semantic page/section header primitives, then apply them consistently to mobile and desktop navigation and the Today, Calendar, Stats, More, and overlay surfaces. Retain the separate responsive compositions where they improve information density; do not change store/data logic or introduce a UI framework.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS v4, existing CSS custom properties, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-11-material-3-expressive-redesign.md`

## Global Constraints

- Preserve the existing forest palette, product name, serif/display character, private local-first nature, dark/light theme support, and approachable tone.
- No new product features, analytics, accounts, cloud sync, network data, dependencies, or data migrations.
- Preserve existing locally stored records and the current streak policy exactly (slips count in runs; one unmarked day may be bridged).
- Do not change or revisit the explicitly excluded Markdown-renderer security finding.
- Keep existing data semantics and behavior; visual refactoring only, apart from minor affordance/accessibility adjustments needed to express existing actions.
- Preserve the prior uncommitted project-fix changes; build on current branch and do not reset or overwrite them.
- No rebrand, no Google logos or copied Google screen layouts, and no claim of Google affiliation.

## Review Focus

- **320–390 px phone widths, long dates, and large text:** no horizontal overflow or clipped primary actions. Pin in Task 6 responsive verification.
- **1024–1259 px desktop/tablet range:** shell, sidebar, and content columns remain balanced rather than squeezing card actions. Pin in Task 6 responsive verification.
- **Light theme and day-state colors:** clean/slip/relapse/selected/today remain legible against the surface. Pin in Task 1 theme checks and Task 6 visual QA.
- **Reduced-motion preference:** no new essential action or state depends on motion; decorative motion is reduced. Pin in Task 1 motion checks and Task 6 visual QA.
- **Keyboard/screen-reader navigation and period selection:** active view and selected range remain exposed as semantic state. Pin in Task 2 and Task 5 tests.

---

### Task 1: Establish shared expressive primitives and tokens

**Files:**
- Create: `src/components/tracker/expressive-primitives.tsx`
- Modify: `src/app/globals.css`
- Create: `tests/expressive-primitives.test.tsx`

**Interfaces:**
- Consumes: existing CSS roles (`--surface-*`, `--primary`, `--on-surface`, `--on-surface-variant`, `--outline-variant`) and existing typography tokens.
- Produces: `ExpressivePageHeader({ eyebrow, title, description?, trailing?, className? })` and `ExpressiveSectionHeading({ eyebrow?, title, trailing? })`; both render semantic headings and compose shared `expressive-*` CSS classes.

- [x] **Step 1: Write the failing test**

  Add `ExpressivePageHeader` tests asserting one level-one heading with the supplied title, visible eyebrow and optional description, and a trailing action within the header. Add an `ExpressiveSectionHeading` test asserting a level-two title and optional trailing content.

- [x] **Step 2: Run test to verify it fails**

  Run: `npm test -- tests/expressive-primitives.test.tsx`
  Expected: FAIL because the new primitives do not exist.

- [x] **Step 3: Implement the primitives and shared token layer**

  Add the exact exported component props above. In `globals.css`, define a restrained set of expressive spacing, shape, elevation, and focus tokens from the existing theme roles; update shared card, page-header, section-heading, and focus-visible styles to use the tokens. Keep both `.light` and default dark roles supported. Add no new dependency and preserve the existing reduced-motion media query behavior.

- [x] **Step 4: Run the focused test and theme checks**

  Run: `npm test -- tests/expressive-primitives.test.tsx`
  Expected: PASS. Inspect CSS for both theme scopes and reduced-motion rules.

### Task 2: Unify responsive shell and navigation language

**Files:**
- Create: `src/components/tracker/navigation-items.ts`
- Modify: `src/components/tracker/bottom-nav.tsx`
- Modify: `src/components/tracker/desktop-sidebar.tsx`
- Modify: `src/components/tracker/desktop-workspace.tsx`
- Modify: `src/app/globals.css`
- Create: `tests/navigation-consistency.test.tsx`

**Interfaces:**
- Consumes: `ExpressivePageHeader` / shared tokens from Task 1; existing `AppView` and `AppUIProvider`.
- Produces: `APP_NAV_ITEMS`, one typed nav item per `AppView`, with shared labels `Today`, `Calendar`, `Stats`, `More`; desktop-only captions may add context without changing labels.

- [x] **Step 1: Write the failing test**

  Render mobile and desktop navigation under `AppUIProvider`. Assert both expose the same four primary labels, exactly one current page is marked, and activating `Calendar` updates `aria-current="page"` in both navigation variants.

- [x] **Step 2: Run test to verify it fails**

  Run: `npm test -- tests/navigation-consistency.test.tsx`
  Expected: FAIL because desktop currently labels `Stats`/`More` differently as `Insights`/`Library` and the variants do not share navigation definitions.

- [x] **Step 3: Implement shared navigation and responsive shell styling**

  Export `APP_NAV_ITEMS` from `navigation-items.ts` with typed keys, labels, desktop captions, and Lucide icon components. Consume it from both nav components. Use common active-indicator, focus, spacing, and surface tokens while retaining a bottom bar on phones and a persistent rail on wide screens. Apply the shared page header to the desktop shell without duplicating page titles.

- [x] **Step 4: Run the focused test**

  Run: `npm test -- tests/navigation-consistency.test.tsx`
  Expected: PASS; active view remains keyboard operable and semantically announced.

### Task 3: Recompose Today around the next useful action

**Files:**
- Modify: `src/components/tracker/today-view.tsx`
- Modify: `src/components/tracker/desktop-workspace.tsx` (`DesktopToday`)
- Modify: `src/app/globals.css`
- Create: `tests/today-expressive.test.tsx`

**Interfaces:**
- Consumes: shared primitives and tokens from Task 1; shared nav/shell language from Task 2; existing `TodayView`, `DesktopToday`, and store actions.
- Produces: responsive Today hierarchy with date/prompt and check-in actions as the primary region, with current run, personal milestone, tools, and affirmation as secondary supportive context.

- [x] **Step 1: Write the failing test**

  Render the desktop Today view under `AppUIProvider`; assert the check-in section precedes the current-run section in document order, and all three existing mark actions remain named and operable. Assert the mobile Today heading and check-in action labels are present.

- [x] **Step 2: Run test to verify it fails**

  Run: `npm test -- tests/today-expressive.test.tsx`
  Expected: FAIL on desktop section order before the redesign.

- [x] **Step 3: Recompose Today without changing streak calculations**

  Use the shared page/section primitives. Give the check-in the clearest visual weight and a compact, glanceable layout; use a quieter run/milestone treatment and preserve all existing actions, copy constraints, and local state. Keep mobile stacking and desktop information density intentional. Do not modify the store or streak helpers.

- [x] **Step 4: Run the focused test**

  Run: `npm test -- tests/today-expressive.test.tsx`
  Expected: PASS, with the check-in hierarchy first and every existing mark available.

### Task 4: Make Calendar feel like an expressive, legible record

**Files:**
- Modify: `src/components/tracker/calendar-view.tsx`
- Modify: `src/components/tracker/desktop-workspace.tsx` (`DesktopCalendar`, `DesktopDayInspector`)
- Modify: `src/app/globals.css`
- Create: `tests/calendar-expressive.test.tsx`

**Interfaces:**
- Consumes: shared primitives/tokens from Task 1; existing calendar interaction hook, direct day-detail actions, and store operations.
- Produces: consistent month navigation, state/selection language, and responsive day inspector surfaces without changing date or streak semantics.

- [x] **Step 1: Write the failing test**

  Render Calendar under `AppUIProvider`; assert a level-one `Calendar` heading, an initially available day inspector with direct `Clean`, `Slip`, `Relapse`, and note actions, and `aria-pressed` on selected day buttons.

- [x] **Step 2: Run test to verify it fails**

  Run: `npm test -- tests/calendar-expressive.test.tsx`
  Expected: FAIL because Calendar currently exposes the month as its page heading rather than the shared Calendar heading.

- [x] **Step 3: Apply the shared record hierarchy**

  Use shared page/section primitives and tokens in the mobile month view and desktop month explorer/inspector. Improve selected/today/state distinction, action hierarchy, and small-screen detail layout. Retain month navigation, date-key behavior, locked-slip behavior, selected-day actions, and existing touch gestures.

- [x] **Step 4: Run the focused test and existing gesture tests**

  Run: `npm test -- tests/calendar-expressive.test.tsx tests/calendar-interaction.test.tsx`
  Expected: PASS; no changes to gesture semantics or day-state behavior.

### Task 5: Clarify Stats and carry the system through More and overlays

**Files:**
- Modify: `src/components/tracker/stats-view.tsx`
- Modify: `src/components/tracker/desktop-workspace.tsx` (`DesktopInsights`, `DesktopLibrary`)
- Modify: `src/components/tracker/more-view.tsx`
- Modify: `src/components/tracker/sheets/sheet-manager.tsx`
- Modify: `src/components/tracker/sheets/*.tsx` only where shared visual primitives are directly consumed
- Modify: `src/app/globals.css`
- Create: `tests/stats-period-controls.test.tsx`

**Interfaces:**
- Consumes: shared primitives/tokens and navigation labels from earlier tasks; existing lifetime stats, selected-window stats, and sheet actions.
- Produces: explicit lifetime/selected-period grouping and accessible pressed state on period selectors; consistent surface, button, and heading hierarchy across More and current overlays.

- [x] **Step 1: Write the failing test**

  Render Stats under `AppUIProvider`; assert range buttons expose `aria-pressed`, selecting `30D` updates the pressed state, and labels visibly distinguish lifetime best from range-qualified summaries.

- [x] **Step 2: Run test to verify it fails**

  Run: `npm test -- tests/stats-period-controls.test.tsx`
  Expected: FAIL because period controls currently have no pressed-state semantics.

- [x] **Step 3: Apply clear time lenses and shared surface styling**

  Use shared page and section headings. Group lifetime and selected-period measures with persistent labels; do not alter calculations. Add `aria-pressed` to the existing range buttons. Apply common expressive card, list, sheet, and modal tokens to More, desktop Library, and existing overlays, retaining all current actions and copy.

- [x] **Step 4: Run the focused and accessibility tests**

  Run: `npm test -- tests/stats-period-controls.test.tsx tests/settings-accessibility.test.tsx`
  Expected: PASS; period selection remains operable by keyboard and reports its selected state.

### Task 6: Responsive and full-project verification

**Files:**
- Review: all files changed in Tasks 1–5; no new feature scope.

**Interfaces:**
- Consumes: completed expressive UI system and existing project scripts.
- Produces: verified responsive redesign with unchanged local records and streak semantics.

- [x] **Step 1: Run all automated checks**

  Run: `npm test && npm run typecheck && npm run lint && npm run build && git diff --check`
  Expected: all commands exit 0; Vitest reports all tests passing; lint reports no warnings/errors.

- [ ] **Step 2: Inspect responsive states**

  Use the live app preview at 320, 390, 768, 1024, and 1440 CSS-pixel widths, in dark and light themes. Check Today, Calendar, Stats, More, one sheet, long labels, selected/locked day states, keyboard focus, and reduced motion. Correct any overflow, clipped actions, theme contrast, or breakpoint imbalance without changing data or policy.

- [x] **Step 3: Review the diff for scope**

  Run `git status --short --branch`, `git diff --check`, and inspect the diff. Confirm only redesign files plus tests/spec/plan are newly changed for this task; preserve all pre-existing uncommitted project-fix work and do not commit or push unless asked.
