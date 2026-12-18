## Inbox

- **T50** `bug` **Mark eight more components as client components**

  alert-dialog, chart, popover, navigation-menu, input-otp, combobox, toggle-group and carousel use hooks or context but have no `"use client"` line, and the package build keeps directives without adding them. Importing one into a Next.js server component would likely fail.

  Done when: every component that uses hooks, context or event handlers starts with `"use client"`, and `npm run check:tokens` (or another check) fails when one is missing.

- **T51** `ux` **Make Studio's panel fields extra small**

  Studio's panel fields were meant to be `xs` (24px) after T43 brought three control sizes. Studio follows the published package, so this waits for the release that ships T43.

  Done when: after that release, Studio's panel inputs and selects are 24px and nothing in the panel looks out of step.

- **T52** `feat` **Give Combobox a control size**

  Input, Select and Button take `xs`, `default` and `lg` since T43; Combobox has no size prop, so it cannot sit in a row of small controls.

  Done when: Combobox takes `size` like Select, with a story and a showcase variant for all three.

- **T53** `bug` **Make Studio's Advanced panel reachable**

  Studio has an Advanced panel (it holds the shadow editor, among others) that nothing in the interface opens, so those settings cannot be edited.

  Done when: the Advanced panel opens from Studio's interface and its settings change the preview.

- **T54** `bug` **Make Studio's CSS export win over Nova**

  The CSS export writes the theme on `:root` and `.dark`, but ThemeProvider sets `data-theme="nova"`, whose rules win, so a pasted export can lose to Nova's values.

  Done when: a theme exported from Studio and pasted into a project that uses ThemeProvider shows the theme's values, checked in a test project.

- **T55** `ux` **Give NavigationMenu a token shadow**

  The NavigationMenu popup uses a bare Tailwind `shadow`, not one of the elevation tokens (probably `shadow-floating`, like the other popups), and still carries dead classes for `viewport={false}`.

  Done when: the popup's shadow is a token, the dead classes are gone, and `check:tokens` would catch a bare `shadow`.

- **T56** `ux` **Show hover on dark outline Buttons**

  In dark mode an outline Button placed on a light fill changes lightness by about 0.006 on hover, which cannot be seen.

  Done when: the hover change is visible in light and dark on every surface level, measured.

- **T57** `bug` **Line up icons in the Sidebar's icon rail**

  When the Sidebar collapses to icons, the icons of `sm` and `lg` rows sit at a different x than default rows.

  Done when: every row's icon has the same centre in the collapsed rail, checked by a test.

- **T58** `chore` **Give the looping animations a token**

  The InputOTP caret blinks at tw-animate's fixed 1.25s, and Spinner and Skeleton use Tailwind's `animate-spin` and `animate-pulse`; none follows the theme's motion inputs or a token.

  Done when: each loop takes its timing from a token, and reduced motion is handled the same way for all three.

- **T59** `chore` **Smaller loose ends from the Fluid Functionalism run**

  Parts with `bg-card` or `bg-background` inside a dialog don't step a surface level; Showcase section labels don't glide like the other highlights; a ScrollBar added by hand gets no edge fade; Item's title still uses `leading-snug`; the showcase's static Dialog tile copies the close button's classes and can drift; a wide `typeset` table has no edge fade; several docs and source files fail `prettier --check` at HEAD.

  Done when: each is fixed or dropped with a reason.

---

## Open items

---

## Needs input

---

## Parked

---
