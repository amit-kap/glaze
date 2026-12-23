## Inbox

---

## Open items

- **T123** `bug` **ColorField shows a long value from its end**

  In right-to-left, a value too long for the box, such as `var(--muted-foreground)`, shows its tail instead of its start.

  Done when: a long value in a right-to-left ColorField shows its start.

- **T124** `ux` **AlignmentGrid announces spread and stretch values**

  With a spread, stretch or baseline value no radio is checked, so a screen reader hears no current alignment.

  Done when: a screen reader hears the shown alignment for every value.

- **T125** `bug` **Theme script helpers may fail in server components**

  `themeScript` and `themeScriptHash` live in a `"use client"` module, so calling them from a Next.js server component would likely throw (not checked in a Next app).

  Done when: a Next.js server component calls both and builds.

---

## Needs input

---

## Parked

---
