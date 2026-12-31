## Inbox

- **T185** `chore` `medium` **A linter for the guardrails**

  Agents can overlook the written guardrails, and `check:tokens` catches only 10 of the 55. The 29 rules marked `linter` in `apps/showcase/src/guardrails/rules.ts` can be caught by reading the code, so a check in `Verify:` stops the commit and names the rule. Start with the clear-cut rules; one with fair exceptions, such as a small negative margin, needs a way to allow them.

  Done when: each of the 29 rules has a test where its Don't fails and its Do passes, Glaze's own code passes, and those rules are marked `now`.

---

## Open items

- **T167** `ux` `low` **Escape in a NumberField closes its dialog**

  Escape after typing in a `NumberField` inside a dialog puts the old value back and also closes the dialog, so undoing a typed number loses the place (seen in the browser while building T153; it was so before).

  Done when: Escape with a typed number only restores it, and a second Escape closes the dialog.

- **T168** `bug` `low` **Color fields accept invalid color text**

  `parseColor` reads text that CSS refuses, such as `hsl(10foo 50% 50%)` or `lab()` with commas, so a field can show a color the browser does not paint (from reading the code after T154, not tried).

  Done when: `parseColor` gives null for an unknown unit and for commas in the notations that have no comma form.

- **T169** `bug` `low` **The gradient editor is half mirrored in right-to-left**

  In right-to-left the stop handles of `GradientEditor` mirror but its gradient does not, so the 0% stop sits over the color of the 100% end (seen in the screenshots of T157).

  Done when: in right-to-left, with a `DirectionProvider`, each stop handle sits on its own color, by pointer and by keys.

- **T170** `ux` `low` **Hue thumb is slightly off its color**

  Near the ends of the hue track of `ColorPicker` the color under the thumb differs from the value by up to about 10 degrees, since the thumb stops short of the ends and the gradient does not (measured while building T157).

  Done when: the color under the middle of the thumb is within 2 degrees of the value along the whole track.

- **T171** `ux` `low` **Remove icons in small chips are large**

  At size `xs` the remove icons in the chips of a `Combobox` are 16px beside caption text, while the other icons at that size are 12px (measured while building T158).

  Done when: at `xs` a chip's remove icon is 12px and still easy to hit, and the other sizes look as before.

- **T172** `chore` `low` **Browser tests miss errors on the window**

  `trackErrors` in `e2e/helpers.ts` does not see an error that only reaches the window, such as a ResizeObserver loop, so the suite passed while toasts raised one (seen while building T159).

  Done when: an error event on the window fails every test that uses `trackErrors`, and the suite passes.

- **T173** `bug` `low` **ColorField ignores the description of a Field**

  Inside a Base UI `Field` the description reaches the opacity of a `ColorField` but not its color code, which is a plain input (seen while building T160).

  Done when: the color code of a `ColorField` in a `Field` has the description of the `Field`, as `Input` does.

- **T174** `ux` `low` **Hovered muted text is faint on muted**

  Muted text on the hover fill over a `--muted` surface has a contrast of 4.21 in light, under the 4.5 needed; a darker text that passes everywhere would be a visible change (measured while building T161).

  Done when: muted text has 4.5 or more on the hover fill over `--muted` in light and dark.

- **T175** `ux` `low` **An open quiet select looks closed**

  An open quiet `SelectTrigger` has no fill once the pointer leaves it, while `docs/prd.md` says that open controls keep the hover fill (measured while building T161).

  Done when: an open quiet `SelectTrigger` keeps the hover fill, as an open menu button does.

- **T176** `ux` `low` **Charts made from a brand color fade**

  With a custom brand color Studio mixes chart colors 2 to 5 into the background, so they almost disappear: with a blue brand the fifth has a contrast of 1.01 on a dark card and 1.24 on a light one (measured while building T165).

  Done when: with any of the brand colors Studio offers, each of the five chart colors has 3 or more on the card in light and dark.

- **T177** `bug` `low` **Radar chart labels are cut in Studio**

  In the dashboard of Studio at 1440px the labels "Beauty" and "Clothing" of the "Sales by category" chart are cut off (seen in the screenshots of T165).

  Done when: all five labels of the chart show whole at 1440px and at the narrower preview sizes.

- **T178** `ux` `low` **Red text is faint on its own tint**

  In light, destructive text on its 10% tint, as in a destructive button, badge or menu item, has a contrast of 4.11, and `--severity-critical` has 3.97, under the 4.5 that `docs/prd.md` promises for status text (measured while building T166).

  Done when: destructive and critical text have 4.5 or more on their own 10% tint on the page and a card, in light and dark.

---

## Needs input

---

## Parked

---
