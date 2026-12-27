## Inbox

- **T138** `bug` **Kbd mirrors a lone bracket in right-to-left**

  A `Kbd` holding only `[` is drawn as `]` in right-to-left, so it names the wrong key (seen in the browser after T135).

  Done when: in right-to-left a `Kbd` shows `[` and `]` as written.

- **T139** `bug` **Empty NumberField shows a typed minus reversed**

  With `value={null}` in right-to-left, the text being typed follows the page direction, so -12 may show as 12- until entered (from reading the code after T137, not tried).

  Done when: a negative number typed into an empty field in right-to-left reads with the minus first.

- **T140** `feat` **Muted look for inherited field values**

  (from Duet) Duet's inspector shows a value a layer inherits in grey and one it sets itself in the normal colour, but `NumberField`, `ColorField`, `FontFamilyPicker`, `FontWeightPicker` and `Select` have no such look, so Duet colours their parts through `data-slot` selectors. Detail in `docs/requests/duet.md`.

  Done when: each of those fields takes one prop that shows its value in the muted colour, in light and dark, and still edits as usual.

- **T141** `feat` **Hover action slot in value fields**

  (from Duet) A field that overrides an inherited value has a reset button on hover and on focus, and the fields have no place for it, so Duet lays a button over the end of the field. Detail in `docs/requests/duet.md`.

  Done when: each of those fields takes an action that shows on hover and keyboard focus inside its frame, without moving or covering the value.

- **T142** `feat` **NumberField steps from zero when empty**

  (from Duet) With `value={null}`, an arrow key or a scrub counts from 0, so a width that reads "Fill" and is drawn 320 wide jumps to 1. Duet handles the keys and the pointer itself, around the field. Detail in `docs/requests/duet.md`.

  Done when: a caller can say what an empty field steps from, and an arrow key and a scrub start there while the placeholder still shows.

- **T143** `bug` **A long word runs out of a toast**

  (from Duet) A toast's description does not break a word wider than the toast, such as a file path with no space, so it runs under the close button and past the edge. Detail in `docs/requests/duet.md`.

  Done when: a title and a description with a 100-character word wrap inside the toast.

- **T144** `feat` **Segmented control without a track**

  (from Duet) `SegmentedControl` always draws a track, so in a bar that is already a box, such as a floating toolbar, it looks like a box inside a box. A variant without one would be a row of equal icon buttons, where the chosen one has the muted background. Detail in `docs/requests/duet.md`.

  Done when: a variant draws no track and no pill, and keeps the one tab stop and the arrow keys.

- **T145** `feat` **NumberField ignores a number typed again**

  (from Duet) `onValueChange` is not called when the typed number is the one already shown. In a field that shows a measured value, such as the width of a layer that fills its parent, typing that number means "set it", and the caller never hears of it. Detail in `docs/requests/duet.md`.

  Done when: a caller can hear of every typed number, also an unchanged one.

- **T146** `feat` **Colors for marks over a design**

  (from Duet) Duet draws a frame's padding and gaps over the design itself, so their two colors have to show on white and on black and cannot follow the theme. Glaze has no such colors, so Duet keeps two of its own. Detail in `docs/requests/duet.md`.

  Done when: Glaze has two or more colors that are the same in light and dark, for marks on content that is not the app's own.

- **T147** `bug` **Color fields do not read color names**

  (from Duet) `parseColor` in `lib/color` does not read CSS color names, `transparent`, `hwb()`, `lab()`, `lch()` or `color-mix()`. `ColorField`, `ColorPicker` and `GradientEditor` then show such a value as text with an empty swatch and no opacity, and the picker opens on black. Detail in `docs/requests/duet.md`.

  Done when: a `ColorField` with the value `red`, `rebeccapurple` or `transparent` shows its code, swatch and opacity, and its picker opens on it.

- **T149** `feat` **Hide the opacity in color pickers**

  (from Duet) `ColorPicker` and `ColorField` always offer an opacity. For a color that can have none, such as a page's background, the slider then does nothing. Detail in `docs/requests/duet.md`.

  Done when: a prop hides the opacity slider and its field, and the value is then always opaque.

- **T150** `bug` **ColorField picker grows too wide**

  (from Duet) The popup of `ColorField` has no width of its own. In RGB, HSL and OKLCH the picker is 605 px wide, and in Hex 271 px. Detail in `docs/requests/duet.md`.

  Done when: the picker of a `ColorField` has the same width in all four notations.

- **T151** `feat` **Segments that arrows do not choose**

  (from Duet) In a `SegmentedControl`, an arrow key always chooses the next option. When an option opens something, such as Image in a fill's picker with its file dialog, moving past it with the keyboard sets that off. Detail in `docs/requests/duet.md`.

  Done when: an option can be set so that an arrow key only moves the focus onto it, and Space, Enter or a click chooses it.

---

## Open items

---

## Needs input

---

## Parked

---
