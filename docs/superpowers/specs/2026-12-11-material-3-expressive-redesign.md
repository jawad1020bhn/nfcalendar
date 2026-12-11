# Steady — Material 3 Expressive Redesign

**Status:** Approved to proceed by the user on 2026-12-11. The visual concept preview was inaccessible to the user; proceed from this written design direction.

## Intent

Give Steady a more polished, memorable, cohesive Material 3 Expressive experience that feels carefully art-directed and native across phone, tablet, and desktop. The aim is Google's level of interaction and craft—not to imitate a Google product or discard Steady's identity.

## Design direction

**A quiet, confident forest-green instrument for daily practice.** Preserve the existing forest palette, product name, serif/display character, private local-first nature, dark/light theme support, and approachable tone. Add expressive contrast and character through clearer hierarchy, richer tonal layering, purposeful asymmetry, carefully chosen accent moments, and responsive motion—not through visual noise, gradients on every surface, or a brand reset.

## Proposed experience

- **One responsive system:** align mobile and desktop navigation, view headers, selected/active states, surface elevations, typography, spacing, radii, focus states, and motion. Keep layout adaptations where they genuinely help each screen size; do not force phone layouts onto desktop.
- **Today as a calm focal point:** make today's prompt and mark the first, clearest decision; make current run supportive context rather than a scorecard. Use a distinctive but restrained run/milestone treatment, visually secondary to the next useful action.
- **Calendar as an explorable record:** retain the fast month grid, improve day-state contrast and selection, and make mark, note, and details affordances visibly discoverable on touch and pointer. On small screens, show useful controls without relying on gesture knowledge.
- **Stats as two clearly named lenses:** separate lifetime story (current/best run and cumulative context) from the selected range (30/90 days or all time), using persistent labels and section grouping—not only a tooltip.
- **More and overlays:** carry the same system tokens, dialog/sheet hierarchy, button shapes, and motion through existing features without adding new capabilities.
- **Expressive detail:** use a small set of custom motifs tied to practice and time, varied but intentional card shapes, meaningful empty states, and motion that acknowledges actions. Respect reduced-motion preferences and keep controls keyboard accessible.

## Non-goals / constraints

- No rebrand, no Google logos or copied Google screen layouts, and no claim of Google affiliation.
- No new product features, analytics, accounts, cloud sync, network data, dependencies, or data migrations.
- Preserve existing locally stored records and the current streak policy exactly (slips count in runs; one unmarked day may be bridged).
- Do not change or revisit the explicitly excluded Markdown-renderer security finding.
- Keep existing data semantics and behavior; visual refactoring only, apart from minor affordance/accessibility adjustments needed to express existing actions.
- Preserve the prior uncommitted project-fix changes; build on current branch and do not reset or overwrite them.

## Implementation approach

Evolve the shared CSS tokens and interaction primitives first, then apply them to navigation/shell, Today, Calendar, Stats, and existing sheets/library. Keep business logic and store untouched unless a visual affordance needs an existing action wired more clearly. Prefer a few reusable responsive primitives over duplicating another screen-specific visual language. Use current dependencies and design tokens; avoid a component-library migration.

## Acceptance criteria

- Mobile and desktop feel like one product while retaining appropriately different information density and navigation patterns.
- Today’s mark and immediate next step are the most legible actions; streak context reads as supportive, not judgmental.
- Calendar state, selection, and mark/note/detail actions are discoverable without hidden gestures.
- Stats explicitly identify lifetime values versus values controlled by the selected period.
- Existing local data, streak policy, dark/light mode, keyboard operation, and reduced-motion behavior remain intact.
- No horizontal overflow at phone widths; layouts remain balanced at tablet and wide desktop breakpoints.
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `git diff --check` pass.
