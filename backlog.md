## Inbox

---

## Open items

- **T129** `bug` **Other pure helpers fail in server components**

  `contrastLevel`, `shortcutKeys`, `gradientCss`, `navigationMenuTriggerStyle`, `tabsListVariants`, `numberFieldVariants`, `checker` and `FONT_WEIGHTS` sit in `"use client"` files, so a Next.js server component can't use them (tried in a real app). `resolveToken`'s docs promise `null` on the server, but calling it from a server component throws.

  Done when: a server component uses each of the eight and builds, and the docs say where `resolveToken` works.

- **T130** `bug` **ColorField shows a value's end on focus**

  Focusing a long value in `ColorField` without a click scrolls to its end, in both directions, although all of it is selected (tried with `focus()`, not the Tab key).

  Done when: a long value focused with Tab shows its start.

---

## Needs input

---

## Parked

---
