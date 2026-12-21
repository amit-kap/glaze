## Inbox

- **T100** `feat` **SegmentedControl options take per-option attributes**

  (from Duet) `SegmentedControl` option objects take only value, label, icon and disabled, so a consumer cannot put `data-testid`, `aria-label`, an id or a tooltip trigger on the radio. Duet's toolbar, rail and layout direction control need per-option test hooks, accessible names and tooltips, and the 40 px rail needs its 32 px items on the grid. Detail: `docs/requests/duet.md`

  Done when: an option can carry its own attributes (or attrs) that reach its radio, and an icon rail can size its items without arbitrary child selectors.

- **T101** `bug` **GradientEditor loses pointer capture when stops are rebuilt**

  (from Duet) The editor keys each stop's DOM node by a WeakMap on the stop object. A caller that stores CSS and rebuilds the stop objects each render loses pointer capture after the first move of a drag, so a stop stops at the first step. Detail: `docs/requests/duet.md`

  Done when: a drag keeps its pointer capture while a parent rebuilds stop objects by value, or stops carry a stable id the caller keeps.

- **T102** `bug` **FontFamilyPicker opens unhighlighted after a value change**

  (from Duet) When `value` changes before the list has ever opened, the first opening marks the family but does not highlight it, so the arrow keys do not move on from it. Base UI filters by the search text it took from the first value. Detail: `docs/requests/duet.md`

  Done when: the current family is highlighted on the first opening after its value changed from outside.

- **T103** `bug` **FontFamilyPicker shrinks near the window bottom**

  (from Duet) With little room below the trigger the list opens there as a sliver instead of above, where there is more room. Detail: `docs/requests/duet.md`

  Done when: a picker near the bottom of the window opens its list above the trigger at full height.

- **T104** `feat` **A theme token for icon line width**

  (from Duet) Glaze draws Lucide icons at stroke 2 on a 24 box, so the line gets thinner with the icon: 1.33 px at 16 px, 1.17 at 14 and 1.0 at 12. Icons of different sizes side by side look like different sets. Detail: `docs/requests/duet.md`

  Done when: a theme input sets one line width, and every icon in Glaze's components draws at it at any size.

- **T105** `feat` **AlignmentGrid shows every flex alignment**

  (from Duet) The grid takes only start, center and end, so a frame set to space between, space around, space evenly, stretch or baseline shows nothing. Duet built its own grid that draws these as bars. Detail: `docs/requests/duet.md`

  Done when: the grid draws the three space options along the direction and stretch and baseline across it, for a row and a column, with the same nine points, keys and one tab stop.

- **T106** `feat` **Checkerboard tokens for a transparent surface**

  (from Duet) Nothing in Glaze draws "transparent": Duet's canvas shows a checkerboard when its background is cleared and had to define its own two colours and square size. Detail: `docs/requests/duet.md`

  Done when: the theme gives `--checker-a`, `--checker-b` and `--checker-size` in light and dark, and one utility paints the checkerboard with them.

- **T107** `feat` **An end slot in ColorField**

  (from Duet) A colour field cannot show a short word after its value, so Duet puts "Default" on a line under the field. Detail: `docs/requests/duet.md`

  Done when: `ColorField` takes an `endAdornment` that sits inside the field after the value, muted, without moving the value or the swatch.

- **T108** `feat` **Read a theme token's colour in script**

  (from Duet) Duet needs the real colour of `--sunken` in light and in dark to show it in a colour field, and reads it from a hidden element in each theme scope. Detail: `docs/requests/duet.md`

  Done when: `@amit-kap/glaze/theme` exports a function that returns a token's colour as a hex for a given mode.

- **T109** `feat` **A shortcut recorder**

  (from Duet) Glaze shows keys with `Kbd` but has nothing that records a key press, so Duet built its own for its editable shortcuts. Detail: `docs/requests/duet.md`

  Done when: a button of Kbd chips records the next key press while it records, Esc leaves, Backspace alone clears, a lone modifier is reported, and nothing else on the page hears the keys meanwhile.

---

## Open items

- **T112** `bug` **DataTable loops when selection updates parent state**

  `onSelectionChange` runs on every render, so a parent that stores the rows hits "Maximum update depth exceeded", as `#/data-table` in the showcase does.

  Done when: the `renders data-table` test in `e2e/showcase.spec.ts` passes.

---

## Needs input

---

## Parked

---
