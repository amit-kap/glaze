## Inbox

- **T119** `bug` **SegmentedControl fullWidth ignores icon-only options**

  `fullWidth` says the options share the width, but with `iconOnly` they stay square.

  Done when: icon-only options of a `fullWidth` control share the width equally.

- **T120** `chore` **Steady the browser tests that flake**

  Under load three tests passed only on a rerun or retry: the scroll-fade command list, the Studio Tone step test, and the icon-width test that walks every component in one go and timed out.

  Done when: the full browser suite passes repeatedly with no retries while the machine is busy.

- **T121** `bug` **Showcase side panel covers content in right-to-left**

  With `dir="rtl"` on the whole showcase page, the side panel lies over the left edge of the content.

  Done when: in right-to-left the content is fully visible beside the side panel.

- **T122** `bug` **Search-in-popup comboboxes may lose an outside value**

  FontFamilyPicker lost the highlight for a value set before its first opening, and other comboboxes with the search inside the popup may do the same (not tested).

  Done when: a test shows such a Combobox highlights a value set from outside on its first opening.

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

## Open items

---

## Needs input

---

## Parked

---
