## Inbox

- **T152** `bug` `medium` **Leaving a NumberField rounds an untouched value**

  Clicking into a `NumberField` and leaving it without typing reports a rounded value: 120.456 becomes 120.46 with `reason: "type"` (seen while building T145; not with `measured`). A value changes though nobody edited it.

  Done when: focusing and leaving a field with 120.456 does not call `onValueChange`.

- **T153** `bug` `medium` **Escape in a NumberField drops the focus**

  After typing and pressing Escape the value comes back, but the focus goes to the page body, so the keyboard user loses their place (seen in the browser after T149).

  Done when: after Escape the field shows the old value and still has the focus.

- **T154** `bug` `low` **Some CSS colors are read wrong**

  `parseColor` reads an angle in `turn` as degrees, so `hsl(0.5turn 100% 50%)` is red and not cyan, and gives null for `none`, as in `oklch(0.7 none 0)` (seen in the browser after T147).

  Done when: `turn`, `rad` and `grad` angles and `none` give the color the browser paints.

- **T155** `bug` `low` **Studio's shadow editor misses some color notations**

  The shadow parser in `apps/studio/src/shape.ts` does not match color names, `hwb()`, `lab()` or `lch()`, which `parseColor` reads since T147 (from reading the code, not tried).

  Done when: a shadow written with `red` or `lab()` opens in the editor with its color and comes out unchanged.

- **T156** `bug` `low` **A long Select value has no ellipsis**

  In a narrow `Select` a long value is cut with no ellipsis, and in right-to-left it loses its start, so "Pineapple" reads "eapple" (seen while building T141).

  Done when: a long value ends in an ellipsis and shows its start in both directions.

- **T157** `bug` `low` **The color picker is half mirrored in right-to-left**

  In right-to-left the hue and opacity thumbs mirror but their gradients do not, so a thumb sits over the wrong color, and the channel fields run B, G, R (seen in T149's screenshots, made without a `DirectionProvider`).

  Done when: in right-to-left, with a `DirectionProvider`, each thumb sits on its own color and the channels read R, G, B.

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

## Open items

---

## Needs input

---

## Parked

---
