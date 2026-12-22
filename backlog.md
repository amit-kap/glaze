## Inbox

---

## Open items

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

## Needs input

---

## Parked

---
