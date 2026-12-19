## Inbox

---

## Open items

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

- **T85** `chore` **Ban leading overrides and case transforms**

  `docs/architecture.md` says not to add `leading-*`, yet `field.tsx`, `item.tsx`, `bubble.tsx`, `attachment.tsx`, `questionnaire.tsx` and `calendar.tsx` use them, and `check:tokens` only looks for `uppercase`, so `capitalize` in `data-table.tsx` slips past too. Either enforce both rules or settle the exception in the spec.

  Done when: `check:tokens` fails on `leading-*` and `capitalize` in the library, and every current violation is fixed or documented as an exception.

- **T86** `chore` **Bring icon and component sizes onto tokens**

  The library still has many numeric utilities (about 416, including `w-72`, `w-44`, `min-w-16`, `min-h-11`, `h-5.25`) and about 41 hard-coded icon sizes (`size-4`, `size-3.5`, `size-3`) instead of `--icon-size`, so "every size is a token" is only enforced for bracket literals.

  Done when: the rule says whether numeric spacing utilities are allowed, and icon and component sizes either read tokens or are an explicit documented exception enforced by `check:tokens`.

- **T87** `chore` **Check inline styles and literal custom properties**

  `check:tokens` ignores `style` objects and arbitrary property declarations, so Toast writes `[--gap:0.75rem]`, `[--peek:0.75rem]` and `z-[calc(1000-var(--toast-index))]` in class strings and Gradient Editor positions stops with physical `left` in a style object without failing.

  Done when: the check scans style objects for physical properties and literal sizes, bans arbitrary custom-property and z-index literals in class strings, and the current offenders use tokens.

- **T88** `bug` **Fix gradient editor stops in RTL**

  Gradient Editor positions handles with a style `left` percentage and reads `clientX` against a left-to-right box, so the track and drag math mirror wrongly under `dir="rtl"`. It also keys stops by array index while `sortStops` reorders them, so React reuses the wrong button when stops cross.

  Done when: the track, drag and keyboard steps work in right-to-left, reordering keeps each handle's identity and focus, and an e2e test covers both.

- **T89** `bug` **Fix Switch icon geometry in compact**

  The icon variant's root height uses `h-control-xs` or `h-control-md`, which scale with density, but its cells, thumb and `translate-x-5`/`translate-x-6` are fixed, so the thumb and icons drift out of place in compact density.

  Done when: both icon sizes line up in comfortable and compact density, with an e2e check.

- **T90** `bug` **Give contained Sidebar drawer dialog semantics**

  The contained mobile sidebar draws its own overlay with `role="dialog"` and `aria-label="Sidebar"` but has no `aria-modal`, focus trap, initial focus or Escape handling, unlike the Drawer path used outside a frame.

  Done when: the contained drawer traps focus, closes on Escape and returns focus to the trigger, with an e2e test.

- **T91** `chore` **Take literals and side effects out of Sidebar**

  `SidebarProvider` hard-codes `16rem` and `18rem` widths in a style object, writes the cookie on every toggle with no opt-out, and always binds the global Cmd/Ctrl+B listener, and `sidebar.tsx` is an 850-line monolith.

  Done when: the widths come from tokens or documented settings, cookie persistence and the shortcut can be switched off, and the provider's side effects are contained in hooks.

- **T92** `bug` **Keep ThemeProvider hydration stable on server**

  `ThemeProvider` reads `localStorage` inside a `useState` initializer, so on a server-rendered page the client's first render can differ from the server markup for anything that depends on mode or density, even though `themeScript` avoids the paint flash.

  Done when: a pre-rendered page with `ThemeProvider` hydrates with no mismatch warning and matches `themeScript` behavior.

- **T93** `bug` **Stop stale callbacks in DataTable and FontFamilyPicker**

  Both suppress `react-hooks/exhaustive-deps` on effects that call caller callbacks (`onSelectionChange`, and the font picker's callback), so a caller that changes the callback prop can keep being called with the old one.

  Done when: the effects use a ref or correct dependencies, the lint suppressions are gone, and tests show updated callback props are called.

- **T94** `chore` **Add unit tests for pure theme logic**

  `lib/color.ts`, `lib/generate.ts` and `lib/config.ts` are 400+ lines of pure conversion, CSS generation and migration logic with real edge cases, and they are tested only indirectly through Playwright.

  Done when: the package has a unit test runner and tests cover colour conversions, config migrations and generated CSS without a browser.

- **T95** `chore` **Harden theme CSS parsing in generateThemeCss**

  `lib/generate.ts` parses stylesheets with a flat `/([^{}]+)\\{([^{}]*)\\}/` regex and classifies blocks by selector substring, so nested or reformatted rules in a theme file can be silently classified into the wrong block.

  Done when: the parser handles the CSS shapes Glaze ships (or fails loudly on unsupported ones) and tests cover light, dark and pin blocks.

- **T96** `chore` **Cross-check config inputs against catalog and cn**

  Editable inputs are hand-maintained in both `lib/config.ts` and `theme/catalog.ts` with no check tying them together, and `cn`'s extended utility lists already miss `ease-spring` (used by Switch) and some text sizes.

  Done when: `check:catalog` fails when the config input lists and catalog drift, and `cn` is extended from the same token knowledge or checked against it.

- **T97** `chore` **Share popup shell and dialog chrome**

  AlertDialog repeats most of Dialog's overlay and popup motion classes, and the portal-plus-positioner-plus-`z-overlay` boilerplate is retyped across seven popup components.

  Done when: the shared popup mount and dialog motion live in one place with no public API change, and both checks and e2e pass.

- **T98** `chore` **Share one base field recipe**

  Field shell, size and focus styles are retyped across Input, Select, Combobox, NumberField, ColorField, Textarea and Questionnaire, and repeat `data-[size=xs]:rounded-(--button-radius-xs)` and similar rules by hand.

  Done when: one recipe in `lib/control-styles.ts` or a shared part drives every field's base shape and sizes, and components keep their current props and look.

- **T99** `chore` **Verify package exports and fill story gaps**

  The build script mirrors the source `exports` map by hand, so a new public path can drift between source and dist, and `csp-provider` is the one component file with no story, tile or cell.

  Done when: `check:catalog` or another check fails when source and built exports diverge, and `csp-provider` has a story, tile and cell or a documented exemption.

- **T59** `chore` **Smaller loose ends from the Fluid Functionalism run**

  Parts with `bg-card` or `bg-background` inside a dialog don't step a surface level; Showcase section labels don't glide like the other highlights; a ScrollBar added by hand gets no edge fade; Item's title still uses `leading-snug`; the showcase's static Dialog tile copies the close button's classes and can drift; a wide `typeset` table has no edge fade; several docs and source files fail `prettier --check` at HEAD.

  Done when: each is fixed or dropped with a reason.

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

---
