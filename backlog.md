## Inbox

---

## Open items

- **T144** `feat` **Segmented control without a track**

  (from Duet) `SegmentedControl` always draws a track, so in a bar that is already a box, such as a floating toolbar, it looks like a box inside a box. A variant without one would be a row of equal icon buttons, where the chosen one has the muted background. Detail in `docs/requests/duet.md`.

  Done when: a variant draws no track and no pill, and keeps the one tab stop and the arrow keys.

- **T151** `feat` **Segments that arrows do not choose**

  (from Duet) In a `SegmentedControl`, an arrow key always chooses the next option. When an option opens something, such as Image in a fill's picker with its file dialog, moving past it with the keyboard sets that off. Detail in `docs/requests/duet.md`.

  Done when: an option can be set so that an arrow key only moves the focus onto it, and Space, Enter or a click chooses it.

- **T146** `feat` **Colors for marks over a design**

  (from Duet) Duet draws a frame's padding and gaps over the design itself, so their two colors have to show on white and on black and cannot follow the theme. Glaze has no such colors, so Duet keeps two of its own. Detail in `docs/requests/duet.md`.

  Done when: Glaze has two or more colors that are the same in light and dark, for marks on content that is not the app's own.

- **T149** `feat` **Hide the opacity in color pickers**

  (from Duet) `ColorPicker` and `ColorField` always offer an opacity. For a color that can have none, such as a page's background, the slider then does nothing. Detail in `docs/requests/duet.md`.

  Done when: a prop hides the opacity slider and its field, and the value is then always opaque.

---

## Needs input

---

## Parked

---
