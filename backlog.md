## Inbox

- **T126** `bug` **CommandDialog scrolls short while still opening**

  Pressing End in a `CommandDialog` while it is still zooming in scrolls 12px short, leaving the last row under the fade until the next key.

  Done when: End pressed during the opening leaves the last row clear of the fade.

- **T127** `bug` **Import line is reversed in right-to-left**

  On showcase component pages the import line is laid out right-to-left: the closing quote jumps to the start, and at 768px the start of the code is cut off.

  Done when: in right-to-left the import line reads left to right and shows its start.

- **T128** `bug` **SegmentedControl highlight stays after a direction switch**

  If `dir` changes while the page is open, the highlight stays at its old place, on an option that is not selected.

  Done when: after a live change of `dir` the highlight is on the selected option.

- **T129** `bug` **Other pure helpers fail in server components**

  `contrastLevel`, `shortcutKeys`, `gradientCss`, `navigationMenuTriggerStyle`, `tabsListVariants`, `numberFieldVariants`, `checker` and `FONT_WEIGHTS` sit in `"use client"` files, so a Next.js server component can't use them (tried in a real app). `resolveToken`'s docs promise `null` on the server, but calling it from a server component throws.

  Done when: a server component uses each of the eight and builds, and the docs say where `resolveToken` works.

- **T130** `bug` **ColorField shows a value's end on focus**

  Focusing a long value in `ColorField` without a click scrolls to its end, in both directions, although all of it is selected (tried with `focus()`, not the Tab key).

  Done when: a long value focused with Tab shows its start.

---

## Open items

- **T131** `bug` **The side panel scrolls sideways**

  The side panel's divider lines are 16px wider than the panel, so it scrolls sideways and cuts off its left padding.

  Done when: the side panel cannot scroll sideways with every section open.

- **T132** `ux` **Calmer component pages with default-size controls**

  Component pages draw a line under the heading block, and the playground's controls are extra small.

  Done when: there is no line between the heading block and what follows, and every playground control is the default size.

---

## Needs input

---

## Parked

---
