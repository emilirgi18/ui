# ADR-007: Toasts on a small region of our own

**Status:** Accepted
**Date:** 2026-12-12
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The spec (section 3) says Toast uses React Aria's toast queue if that API is marked stable when M4
starts, and otherwise a small region of our own with the same props. In `react-aria-components`
1.23.0 every toast export is still prefixed `UNSTABLE_` (`UNSTABLE_ToastRegion`, `UNSTABLE_Toast`,
`UNSTABLE_ToastQueue`).

## Decision
Build our own, with an API shaped like React Aria's so a later switch stays internal:
- `ToastQueue` (a tiny external store read with `useSyncExternalStore`): `add(content, { timeout })`
  returns a key, `close(key)`, `pauseAll()`, `resumeAll()`. A default queue is exported as `toasts`,
  with a `toast()` shortcut.
- `<ToastRegion>` (mount once, e.g. in the root layout): a labelled landmark (`role="region"`,
  "Notifications"). Ordinary toasts go into a persistent `aria-live="polite"` list (present before
  anything is added). `danger` toasts go into a list of their own above it, each with
  `role="alert"`, so they are announced at once and never twice.
- Each toast has a dismiss button. Timers: 5 s by default; none for `danger` or a toast with an
  action (the reader must not lose a choice). Hover or focus inside the region pauses every timer.
- At most four on screen; older ones queue.
- Motion: `[data-slot=toast]` rises in on insert and fades on `data-exiting` (motion.css); without
  motion the toast leaves at once.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| React Aria's `UNSTABLE_` toast behind our wrapper | Better keyboard story (F6 landmark cycling), less code | Unstable API: may change in any minor; the spec's own rule says no | Revisit when React Aria marks it stable (ADR to supersede this one) |
| sonner / react-hot-toast | Mature, animated | A second styling system, own theming; more weight | Would not use our tokens or slots |

## Consequences
### Positive
- No dependency on an unstable upstream API; the public API matches the one we would wrap later.
### Negative
- We own the live-region and timer logic, and its tests.
### Risks
- Screen-reader announcement differences between browsers for inserted live content. Mitigation:
  the list is a persistent `aria-live` container (present before any toast), the standard pattern.

## Dependencies
- ADR-004 (motion slots), ADR-005 (tests).
