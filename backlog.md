## Inbox

- **T75** `ux` **Settle the busy dot under reduced motion**

  With reduced motion on, the busy StatusDot stops fading in and out (decision 9), but Skeleton and the InputOTP caret keep fading, and the Spinner turns into a fade (decision 62). The same kind of motion follows two rules.

  Done when: the busy dot follows the same reduced-motion rule as the other fading marks, or a decision says why it differs.

- **T76** `bug` **Name the controls screen readers can't**

  The remove button on a Combobox chip, and the hue and opacity sliders in Color Picker, have no accessible name. `e2e/cells.spec.ts` lists these four as known gaps.

  Done when: each has a name, and the known gaps are gone from the test.

- **T77** `bug` **Stop Command scrolling the page on load**

  A Command placed in a page scrolls its first row into view when it loads, which moved the showcase grid 928px down. The showcase works round it in its own cell.

  Done when: a page with a Command below the fold stays at the top on load, and the workaround is gone.

- **T78** `bug` **Let Color Picker render on a server**

  Color Picker reads `window` while rendering, to decide whether to show the eyedropper. The server and the browser then disagree, and React reports a hydration error.

  Done when: a pre-rendered page with a Color Picker hydrates with no error.

- **T79** `bug` **Announce Pagination links as links**

  Pagination draws its links through Button, which gives each one a button role, so a screen reader calls a link a button.

  Done when: Pagination's links have the link role and look the same.

- **T81** `bug` **Make Contrast Badge readable on fills**

  Contrast Badge draws its text in the page's text colour with no background of its own, so on a dark fill such as primary it is black on black. Its own "on a fill" example shows it.

  Done when: the badge's text reaches 4.5:1 on the primary and destructive fills, in light and dark.

- **T82** `chore` **Update packages with security alerts**

  GitHub reports 8 alerts in `package-lock.json`: cross-spawn (1 critical, 2 high, on Windows), vite (1 critical, when the dev server is open to the network), glob (2 moderate) and minimatch (2 moderate). They come in through the tools that build and check Glaze, not through what the published package depends on.

  Done when: GitHub shows no open alert for Glaze, and the checks and the full test suite pass.

---

## Open items

### M2 Showcase redesign
Goal: anyone can see every Glaze component on one page, find one by name and open it. Spec: docs/showcase.md

---

## Needs input

- **T67** `ux` **Fit the showcase to phones**

  The grid page, component page and search are drawn for desktop only.

  Done when: both pages and search match the approved phone drawing at 375px, with no sideways scroll.

  Question: the phone layout is not drawn yet. Approve a drawing in Duet first.

  Milestone: M2

---

## Parked

- **T51** `ux` **Make Studio's panel fields extra small**

  Studio's panel fields were meant to be `xs` (24px) after T43 brought three control sizes. Studio follows the published package, so this waits for the release that ships T43.

  Done when: after that release, Studio's panel inputs and selects are 24px and nothing in the panel looks out of step.

- **T59** `chore` **Smaller loose ends from the Fluid Functionalism run**

  Parts with `bg-card` or `bg-background` inside a dialog don't step a surface level; Showcase section labels don't glide like the other highlights; a ScrollBar added by hand gets no edge fade; Item's title still uses `leading-snug`; the showcase's static Dialog tile copies the close button's classes and can drift; a wide `typeset` table has no edge fade; several docs and source files fail `prettier --check` at HEAD.

  Done when: each is fixed or dropped with a reason.

---
