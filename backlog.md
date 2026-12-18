## Inbox

---

## Open items

- **T50** `bug` **Mark eight more components as client components**

  alert-dialog, chart, popover, navigation-menu, input-otp, combobox, toggle-group and carousel use hooks or context but have no `"use client"` line, and the package build keeps directives without adding them. Importing one into a Next.js server component would likely fail.

  Done when: every component that uses hooks, context or event handlers starts with `"use client"`, and `npm run check:tokens` (or another check) fails when one is missing.

- **T54** `bug` **Make Studio's CSS export win over Nova**

  The CSS export writes the theme on `:root` and `.dark`, but ThemeProvider sets `data-theme="nova"`, whose rules win, so a pasted export can lose to Nova's values.

  Done when: a theme exported from Studio and pasted into a project that uses ThemeProvider shows the theme's values, checked in a test project.

- **T53** `bug` **Make Studio's Advanced panel reachable**

  Studio has an Advanced panel (it holds the shadow editor, among others) that nothing in the interface opens, so those settings cannot be edited.

  Done when: the Advanced panel opens from Studio's interface and its settings change the preview.

- **T57** `bug` **Line up icons in the Sidebar's icon rail**

  When the Sidebar collapses to icons, the icons of `sm` and `lg` rows sit at a different x than default rows.

  Done when: every row's icon has the same centre in the collapsed rail, checked by a test.

- **T56** `ux` **Show hover on dark outline Buttons**

  In dark mode an outline Button placed on a light fill changes lightness by about 0.006 on hover, which cannot be seen.

  Done when: the hover change is visible in light and dark on every surface level, measured.

- **T55** `ux` **Give NavigationMenu a token shadow**

  The NavigationMenu popup uses a bare Tailwind `shadow`, not one of the elevation tokens (probably `shadow-floating`, like the other popups), and still carries dead classes for `viewport={false}`.

  Done when: the popup's shadow is a token, the dead classes are gone, and `check:tokens` would catch a bare `shadow`.

- **T52** `feat` **Give Combobox a control size**

  Input, Select and Button take `xs`, `default` and `lg` since T43; Combobox has no size prop, so it cannot sit in a row of small controls.

  Done when: Combobox takes `size` like Select, with a story and a showcase variant for all three.

- **T58** `chore` **Give the looping animations a token**

  The InputOTP caret blinks at tw-animate's fixed 1.25s, and Spinner and Skeleton use Tailwind's `animate-spin` and `animate-pulse`; none follows the theme's motion inputs or a token.

  Done when: each loop takes its timing from a token, and reduced motion is handled the same way for all three.

### M2 Showcase redesign
Goal: anyone can see every Glaze component on one page, find one by name and open it. Spec: docs/showcase.md

- **T60** `ux` **Add the purple top bar**

  Logo, mode button, info popover and a Customize button that opens Studio, on both pages. The side panel stays until T64, without the mode button and Studio link that moved up.

  Done when: the bar matches the drawing in light and dark on both pages, and the install command copies.

- **T61** `feat` **Give every component a small demo**

  Many components have no tile today, so the grid would have holes. Studio's Components tab shares these tiles and must keep working.

  Done when: all 72 components have a demo that fits its cell in the drawing, and Studio's Components tab still builds and shows its tiles.

- **T62** `ux` **Show all components in one grid**

  The overview shows a hand-picked few; it becomes nine sections that open and close, holding all 72. Below desktop width the cells stack until T67.

  Done when: all 72 show, each cell opens its page, every section closes and opens by mouse and keyboard, and the page is still pre-rendered.

- **T63** `chore` **Sort the stories into groups**

  The component page needs to know which stories are Variants, Sizes, States or Compositions, and the stories do not say so today.

  Done when: every story shown in the showcase belongs to one group, and a check fails when one does not.

- **T64** `ux` **Make the component page one scroll**

  A centred column with a back button, previous and next arrows, the import line and the story groups as sections. The side panel goes away here.

  Done when: every component page uses the new layout, the arrows reach all 72, and the side panel is gone.

- **T65** `feat` **Search components from the top bar**

  With the side panel gone, search is the quick way to a component. It also finds names people know from other libraries.

  Done when: on both pages, `/` starts a search and it can be finished by keyboard alone, and "modal" finds Dialog.

- **T66** `feat` **Show similar components in search**

  It helps someone who does not know the exact name. The lists are in the spec, approved by Amit on 2026-12-18.

  Done when: "but" shows Toggle, Toggle Group and Segmented Control under Similar, and a check fails when a list names a component that does not exist.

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
