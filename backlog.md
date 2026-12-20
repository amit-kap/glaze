## Inbox

- **T100** `feat` **SegmentedControl options take per-option attributes**

  (from Duet) `SegmentedControl` option objects take only value, label, icon and disabled, so a consumer cannot put `data-testid`, `aria-label`, an id or a tooltip trigger on the radio. Duet's toolbar, rail and layout direction control need per-option test hooks, accessible names and tooltips, and the 40 px rail needs its 32 px items on the grid. Detail: `docs/requests/duet.md`

  Done when: an option can carry its own attributes (or attrs) that reach its radio, and an icon rail can size its items without arbitrary child selectors.

- **T101** `bug` **GradientEditor loses pointer capture when stops are rebuilt**

  (from Duet) The editor keys each stop's DOM node by a WeakMap on the stop object. A caller that stores CSS and rebuilds the stop objects each render loses pointer capture after the first move of a drag, so a stop stops at the first step. Detail: `docs/requests/duet.md`

  Done when: a drag keeps its pointer capture while a parent rebuilds stop objects by value, or stops carry a stable id the caller keeps.

---

## Open items

---

## Needs input

---

## Parked

---
