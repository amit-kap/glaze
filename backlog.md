## Inbox

---

## Open items

- **T39** `feat` **Add markdown text styles**

  Chat replies and other rendered markdown have no Glaze styles. Add a `typeset` class that sets headings, paragraphs, lists, to-dos, quotes, code, tables and rules in the same type tokens, with a compact version and a way to opt a part out. Space goes only above a block and lines wrap plainly, so streamed text never moves what is already on screen.

  Done when: a story and a showcase tile show every element in light, dark, compact and right-to-left, a streamed reply does not shift earlier lines, and the class ships in the published package.

- **T35** `ux` **Offer Inter as a second font**

  Geist stays Nova's font. Inter is the supported second choice: Studio already lists it, but loads it without its optical size axis, and the docs do not say how to use it in a project. Load `@fontsource-variable/inter/opsz.css`, so large titles and small labels are each drawn for their size, and write down the switch.

  Done when: picking Inter in Studio shows it with optical sizes, a theme exported with Inter shows the same font in a project that installs the package, the package README says how to switch, and Nova still renders in Geist with no Inter in its bundle.

---

## Needs input

---

## Parked

---
