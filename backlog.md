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

---

## Open items

---

## Needs input

---

## Parked

---
