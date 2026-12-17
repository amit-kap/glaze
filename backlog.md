## Inbox

- **T35** `ux` **Offer Inter as a second font**

  Geist stays Nova's font. Inter is the supported second choice: Studio already lists it, but loads it without its optical size axis, and the docs do not say how to use it in a project. Load `@fontsource-variable/inter/opsz.css`, so large titles and small labels are each drawn for their size, and write down the switch.

  Done when: picking Inter in Studio shows it with optical sizes, a theme exported with Inter shows the same font in a project that installs the package, the package README says how to switch, and Nova still renders in Geist with no Inter in its bundle.

- **T36** `ux` **Give every title one style**

  Titles use three line heights, so a theme's Title leading does not reach Dialog, Card or Questionnaire. The `Empty` title alone has tighter letter-spacing, and most titles do not wrap evenly.

  Done when: the titles in Dialog, AlertDialog, Drawer, Card, Empty and Questionnaire take their line height from the type tokens, have no letter-spacing and use `text-balance`, and changing Title leading in Studio moves every title at that size.

- **T37** `ux` **Replace faded text with muted**

  Four places fade a text color instead of using a token: Tabs, SegmentedControl, the Sidebar group label and the Alert error description. Use the muted color, and solid red for the error.

  Done when: no component uses a text color with an opacity step, and the new colors read at 4.5:1 or more in light and dark Nova.

- **T38** `chore` **Write and check the typography rules**

  Glaze has type tokens but no rules for when to use which. Write one short section: what each of the six sizes and three weights is for, two text colors, no uppercase, no letter-spacing on text, balanced titles and pretty paragraphs. Shortcut hints keep their spacing as the one exception.

  Done when: the section is in `docs/architecture.md`, `npm run check:tokens` fails on faded text, uppercase and new letter-spacing, and the library, stories, showcase and Studio pass it.

- **T39** `feat` **Add markdown text styles**

  Chat replies and other rendered markdown have no Glaze styles. Add a `typeset` class that sets headings, paragraphs, lists, to-dos, quotes, code, tables and rules in the same type tokens, with a compact version and a way to opt a part out. Space goes only above a block and lines wrap plainly, so streamed text never moves what is already on screen.

  Done when: a story and a showcase tile show every element in light, dark, compact and right-to-left, a streamed reply does not shift earlier lines, and the class ships in the published package.

- **T40** `ux` **Use see-through highlights on every surface**

  Menus, lists, tables, toggles and other rows mark hover and selected with fixed greys, which fade or vanish on some surfaces. Use a tint of the text color instead, as ghost buttons already do with `--hover-fill` (decision 4), with a stronger one for selected. Build this before T41, whose lighter popups would hide the current grey.

  Done when: every hover, highlighted and selected row or control that uses a fixed grey uses a tint token, hover and selected can be told apart on the page, a card and a popup in light and dark Nova, and the choice is in `docs/decisions.md`.

- **T41** `ux` **Make popups stand out inside dialogs**

  In dark mode a dropdown opened in a dialog has the same background as the dialog. Give surfaces four levels: page, card or dialog, popup, and popup inside a popup. Each is one step lighter than the one it opens from, derived from the card color and one new step setting. The level passes through React context, because popups render outside the dialog.

  Done when: in dark Nova a select, menu, combobox and popover inside a dialog or drawer, and a submenu, are each lighter than what they open from with no props passed, light mode looks the same as before, saved themes still open, the step setting is in the catalog and Studio, and a story shows the nesting.

- **T42** `ux` **Give Nova shadows for dark mode**

  Nova's raised, floating and modal shadows have the same values in light and dark, so they barely show on dark surfaces. Set stronger dark values. Submenus also use the modal shadow while their parent menu uses floating; use floating for both.

  Done when: the three shadows can be seen on dark Nova's page and cards, light mode changes only for submenus, and Studio edits and exports the light and dark shadows separately.

---

## Open items

---

## Needs input

---

## Parked

---
