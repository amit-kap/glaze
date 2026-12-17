## Inbox

---

## Open items

- **T43** `ux` **Use three control sizes everywhere**

  Control heights are 24, 28, 32 and 36px, too close to mean anything, and defaults do not line up: Button is 32px, Tabs 36px, SegmentedControl and NumberField 28px. Use three sizes with the same names everywhere: `xs` 24px (24 in compact) with caption text, `default` 32px (28 in compact) and `lg` 40px (36 in compact) with body text. The 28px `sm` control goes, and `mini` becomes `xs`. Sizes of things that are not controls, such as Avatar, Badge and Card, stay. This is a breaking change: side panel fields (color, font, gradient, number) move from 28px to `xs`, and SegmentedControl and NumberField default to `default`.

  Done when: Button, Toggle, Input, Select, Tabs, SegmentedControl, NumberField and the panel fields share the three names and heights and line up in a row at each size, `data-control-size` and saved themes still work, the sizes are in `docs/prd.md` and the choice in `docs/decisions.md`, and the changelog says what replaces `sm` and `mini`.

- **T44** `ux` **Make compact reach every component**

  Some parts keep a fixed height in compact density: menu, select and combobox rows, table headers, parts of Sidebar, the inset Slider and the Pagination ellipsis, which stays 32px beside 28px page buttons. Take their heights from the density tokens. Text sizes and spacing stay the same in compact, as today.

  Done when: each of these is shorter in compact in whole pixels, the ellipsis matches the page buttons, and normal density looks the same as before.

- **T40** `ux` **Use see-through highlights on every surface**

  Menus, lists, tables, toggles and other rows mark hover and selected with fixed greys, which fade or vanish on some surfaces. Use a tint of the text color instead, as ghost buttons already do with `--hover-fill` (decision 4), with a stronger one for selected. Build this before T41, whose lighter popups would hide the current grey.

  Done when: every hover, highlighted and selected row or control that uses a fixed grey uses a tint token, hover and selected can be told apart on the page, a card and a popup in light and dark Nova, and the choice is in `docs/decisions.md`.

- **T45** `ux` **Carry compact into popups**

  A popup opened from a compact area renders outside it, so it goes back to normal density unless the caller adds `PortalContainer`. Pass the area's density to its popups through React context. T41 needs the same mechanism for surface levels, so build them together.

  Done when: a menu, select, popover, dialog and drawer opened from a compact area on a normal page are compact with no extra props, the reverse works too, `PortalContainer` still works, and a story shows it.

- **T41** `ux` **Make popups stand out inside dialogs**

  In dark mode a dropdown opened in a dialog has the same background as the dialog. Give surfaces four levels: page, card or dialog, popup, and popup inside a popup. Each is one step lighter than the one it opens from, derived from the card color and one new step setting. The level passes through React context, because popups render outside the dialog.

  Done when: in dark Nova a select, menu, combobox and popover inside a dialog or drawer, and a submenu, are each lighter than what they open from with no props passed, light mode looks the same as before, saved themes still open, the step setting is in the catalog and Studio, and a story shows the nesting.

- **T42** `ux` **Give Nova shadows for dark mode**

  Nova's raised, floating and modal shadows have the same values in light and dark, so they barely show on dark surfaces. Set stronger dark values. Submenus also use the modal shadow while their parent menu uses floating; use floating for both.

  Done when: the three shadows can be seen on dark Nova's page and cards, light mode changes only for submenus, and Studio edits and exports the light and dark shadows separately.

- **T46** `ux` **Show when a list has more**

  Combobox, Command and Sidebar hide their scrollbar and have no edge fade, so nothing says there are more rows. Select and menus show the system's own scrollbar. Give all five the edge fade `ScrollArea` already has and one scrollbar look. In browsers that cannot animate the fade, show none, because today both edges stay faded even at the very start and end.

  Done when: in each of the five, a list that is cut off fades at the edge with more rows and is crisp at its true start and end, the highlighted row stays readable while moving with the keyboard, and a browser without scroll-driven animations shows no fade.

- **T47** `ux` **Make ScrollArea quieter and two-way**

  The `ScrollArea` bar always has the same width and takes the faint border color, and horizontal scrolling needs a bar added by hand with no fade. Make the bar thin and quiet, wider and darker on hover and drag, and never fully hidden. Color it with the tint token from T40. Add `orientation` for vertical, horizontal or both, with the fade on the matching edges.

  Done when: the bar can be seen at rest and on hover in light and dark Nova, its grab area stays 10px wide, `orientation` works in all three values and in right-to-left, existing uses of `ScrollBar` still work, and the story and showcase tile show it.

- **T49** `ux` **Glide the highlight in Command and Sidebar**

  Menus, Select and Combobox have one highlight that glides between rows, but Command and Sidebar switch each row's background on its own. Use the same `highlight-scope` layer in both. Build this after T40, which changes the highlight color.

  Done when: the highlight glides between rows with the pointer in both and with the arrow keys in Command, the current Sidebar page keeps its own fill while another row is hovered, filtering Command keeps the highlight on the right row, and reduced motion drops the glide.

- **T48** `ux` **Make every component follow the motion rules**

  Some components break the motion rules in `docs/development.md`. Dialog and AlertDialog open in 100ms, like a small menu and faster than a Tooltip. Accordion, Collapsible and Sidebar close as slowly as they open. Drawer, Toast, NavigationMenu and MessageScroller have fixed timings that ignore the theme's speeds.

  Done when: dialogs open slower than menus and Tooltip uses the fastest speed, Accordion, Collapsible and Sidebar close faster than they open, the fixed timings are calculated from the theme's motion inputs and look the same as today in Nova, changing a speed in Studio changes them, reduced motion still keeps fades and drops movement, and the table in `docs/development.md` matches.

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

- **T35** `ux` **Offer Inter as a second font**

  Geist stays Nova's font. Inter is the supported second choice: Studio already lists it, but loads it without its optical size axis, and the docs do not say how to use it in a project. Load `@fontsource-variable/inter/opsz.css`, so large titles and small labels are each drawn for their size, and write down the switch.

  Done when: picking Inter in Studio shows it with optical sizes, a theme exported with Inter shows the same font in a project that installs the package, the package README says how to switch, and Nova still renders in Geist with no Inter in its bundle.

---

## Needs input

---

## Parked

---
