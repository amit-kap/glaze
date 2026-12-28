## Inbox

- **T167** `ux` `low` **Escape in a NumberField closes its dialog**

  Escape after typing in a `NumberField` inside a dialog puts the old value back and also closes the dialog, so undoing a typed number loses the place (seen in the browser while building T153; it was so before).

  Done when: Escape with a typed number only restores it, and a second Escape closes the dialog.

- **T168** `bug` `low` **Color fields accept invalid color text**

  `parseColor` reads text that CSS refuses, such as `hsl(10foo 50% 50%)` or `lab()` with commas, so a field can show a color the browser does not paint (from reading the code after T154, not tried).

  Done when: `parseColor` gives null for an unknown unit and for commas in the notations that have no comma form.

- **T169** `bug` `low` **The gradient editor is half mirrored in right-to-left**

  In right-to-left the stop handles of `GradientEditor` mirror but its gradient does not, so the 0% stop sits over the color of the 100% end (seen in the screenshots of T157).

  Done when: in right-to-left, with a `DirectionProvider`, each stop handle sits on its own color, by pointer and by keys.

- **T170** `ux` `low` **Hue thumb is slightly off its color**

  Near the ends of the hue track of `ColorPicker` the color under the thumb differs from the value by up to about 10 degrees, since the thumb stops short of the ends and the gradient does not (measured while building T157).

  Done when: the color under the middle of the thumb is within 2 degrees of the value along the whole track.

---

## Open items

- **T158** `bug` `low` **The smallest select chevron ignores its size**

  `select.tsx` and `combobox.tsx` have the class `size-(--icon-size).5`, which is not valid, so the chevron at size `xs` does not get the size meant for it (from reading the code after T141).

  Done when: the chevron at `xs` has a valid size class, and the two match.

- **T159** `bug` `low` **Toasts of different heights raise a browser error**

  Showing a short toast over a tall one raises "ResizeObserver loop completed with undelivered notifications" (seen in the browser after T143). Nothing looks wrong, but it fills error logs.

  Done when: stacking a tall and a short toast raises no error.

- **T160** `feat` `low` **Fields pass a description to screen readers**

  `NumberField`, `ColorField`, `FontFamilyPicker` and `FontWeightPicker` do not pass `aria-describedby` to the element that takes the focus; only `SelectTrigger` does. So a caller cannot say where an `inherited` value comes from (noticed in T140).

  Done when: `aria-describedby` on each of the four is on its focusable element.

- **T161** `ux` `low` **Quiet select text is faint on hover**

  The muted text of a quiet `SelectTrigger` on its hover fill has a contrast of 4.46 in light, just under the 4.5 needed (measured while building T141).

  Done when: the text has 4.5 or more on the hover fill in light and dark.

- **T165** `ux` `low` **Dark chart colors fade into the card**

  Nova's chart colors are the same in light and dark, so on a dark card `--chart-5` has a contrast of 1.18, `--chart-4` 1.73 and `--chart-3` 2.29, and the fifth series almost disappears (seen on the Colors page while building T163).

  Done when: each of the five chart colors has 3 or more on the card in dark, and light looks as before.

- **T166** `ux` `low` **Destructive text is faint on muted**

  `--destructive` text on `--muted` has a contrast of 4.38 in light, just under the 4.5 that small text needs (measured on the Colors page while building T163).

  Done when: destructive text has 4.5 or more on the background, card and muted colors in light and dark.

---

## Needs input

---

## Parked

---
