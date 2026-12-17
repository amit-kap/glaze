## Inbox

- **T35** `ux` **Make Inter the default font**

  Nova uses Geist. Switch it to Inter with its optical size axis (`@fontsource-variable/inter/opsz.css`), so large titles and small labels are each drawn for their size. This changes the look of every project that uses `globals.css`, so the changelog says how to keep Geist.

  Done when: Nova renders in Inter in Studio, the showcase, Storybook and a project that installs the package, Geist is still a choice in Studio, and the README, package README and `docs/` no longer call Geist the default.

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

---

## Open items

---

## Needs input

---

## Parked

---
