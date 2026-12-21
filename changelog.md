# Changelog

## Unreleased
- **T118** `feat` Add playgrounds for the Data display, Conversation, Layout and Editor panels components: 28 more pages show a live preview with controls and its code in place of the examples, so only Chart and Data Table still show examples.
- **T117** `feat` Add playgrounds for the Navigation, Overlays and Feedback components: each of the 21 pages shows a live preview with controls and its code in place of the examples, overlays open from the preview, and the Sidebar stays inside its frame.
- **T116** `feat` Add playgrounds for the Actions and Inputs components and the Colors page: each of the 19 other pages in those sections shows a live preview with controls and its code in place of the examples, and Colors has a sample card with its contrast above the swatches.
- **T115** `feat` Turn showcase pages into playgrounds: Button, Tabs and Typography show a live preview with controls, its code and a shareable address in place of the examples, the side panel always stays visible on wide screens, and component pages no longer have an "All components" button.
- **T114** `ux` Refine the showcase side panel: Introduction and Showcase sit above a line and Typography and Colors, section names match the other rows and use an up chevron, component names slide on hover, and hovered and selected rows take the section headers' purple tint.
- **T113** `feat` Add foundation pages to the showcase: the side panel opens Introduction, Colors and Typography pages, and Overview is renamed to Showcase.
- **T112** `bug` DataTable loops when selection updates parent state: `onSelectionChange` runs only when the selection changes, so storing the rows in parent state no longer loops.
- **T111** `ux` Bring back the showcase side panel tree: an Overview entry opens the grid, and each section lists its components, which open their pages.
- **T110** `ux` Remove the showcase tagline: the top bar shows the Glaze wordmark without "React component library".
- **T51** `ux` Make Studio's panel fields extra small: the panel's number inputs, selects, Google Fonts search and segmented fields are `xs` (24px), matching the rest of the side panel.

## 1.2 (2026-12-19)

- **T59** `chore` Smaller loose ends from the Fluid Functionalism run: Card, Alert and Attachment use the popover surface so they step inside popups, a hand-added ScrollBar brings its edge fade, wide typeset tables fade at the sides, the showcase Dialog tile is a live Dialog, Item's leading override and section-label glide are already handled by T85 and T49, and the repo passes Prettier.
- **T99** `chore` Verify package exports and fill story gaps: `check:catalog` compares source and built exports, and `csp-provider` has a documented exemption from story, tile and cell.
- **T98** `chore` Share one base field recipe: `fieldSurface` and `fieldSize` in `lib/control-styles.ts` drive the base shape and heights of Input, Textarea, Select, Combobox, InputGroup, NumberField, ColorField and Questionnaire.
- **T97** `chore` Share popup shell and dialog chrome: popup mount and positioner layer live in `lib/popup-scope` and `lib/popup-styles`, and Dialog and AlertDialog share their backdrop and motion classes.
- **T96** `chore` Cross-check config inputs against catalog and cn: `check:catalog` fails on drift between `config.ts` inputs and catalog inputs and on missing cn easings, and the missing inputs and easings are added.
- **T95** `chore` Harden theme CSS parsing in generateThemeCss: the parser matches braces and fails loudly on nested, unclosed or malformed rules, and unit tests cover light, dark and pin blocks.
- **T94** `chore` Add unit tests for pure theme logic: Vitest runs in the package and tests cover colour conversions, config migrations and generated theme CSS.
- **T93** `bug` Stop stale callbacks in DataTable and FontFamilyPicker: DataTable calls the latest `onSelectionChange` through a ref and FontFamilyPicker's scroll effect lists its virtualizer, with both lint suppressions gone.
- **T92** `bug` Keep ThemeProvider hydration stable on server: the first render uses the defaults on both sides and the saved choice is read after hydration through React's store snapshot.
- **T91** `chore` Take literals and side effects out of Sidebar: widths read component tokens, cookie persistence and the shortcut can be switched off, and both side effects live in hooks.
- **T90** `bug` Give contained Sidebar drawer dialog semantics: the contained drawer is modal, moves focus in and traps it, closes on Escape and returns focus to its trigger.
- **T89** `bug` Fix Switch icon geometry in compact: the icon switch cells and thumb derive from the control height and padding, so both sizes line up in comfortable and compact density.
- **T88** `bug` Fix gradient editor stops in RTL: the track, drag and keyboard steps mirror under `dir="rtl"`, and stops keep their identity and focus when they cross.
- **T87** `chore` Check inline styles and literal custom properties: `check:tokens` scans style objects and bans literal custom-property and z-index classes, and Toast, Drawer, Slider and the colour pickers use tokens.
- **T86** `chore` Bring icon sizes onto tokens: numeric spacing utilities are documented as following `--space`, icons use `--icon-size`, and `check:tokens` fails on literal icon sizes.
- **T85** `chore` Ban leading overrides and case transforms: `check:tokens` fails on `leading-*` other than `leading-none` and on `capitalize`, and every current violation is fixed.
- **T82** `chore` Update packages with security alerts: the lockfile is refreshed and a root override moves the Storybook docgen plugin to 0.9.1, so `npm audit` reports no vulnerabilities.
- **T81** `bug` Make Contrast Badge readable on fills: ContrastBadge reads in the surrounding text colour with a current-colour border and no fill, so it stays readable on primary and destructive fills in light and dark.
- **T79** `bug` Announce Pagination links as links: PaginationLink draws a plain anchor with the button variants, so screen readers call it a link and it looks the same.
- **T78** `bug` Let Color Picker render on a server: it reads EyeDropper through a client snapshot after hydration, so a pre-rendered Color Picker hydrates with no error.
- **T77** `bug` Stop Command scrolling the page on load: Command rows scroll only their own list, so a Command below the fold leaves the page where it is and the showcase workaround is gone.
- **T76** `bug` Give controls their accessible names: Combobox chip remove buttons and Slider thumbs take the accessible name given to their control, and the known gaps are gone from `e2e/cells.spec.ts`.
- **T75** `ux` Settle the busy dot under reduced motion: the busy StatusDot is a fade and keeps running under reduced motion like the Skeleton pulse and the InputOTP caret blink, through the new `--loop-breathe-duration`.

## 1.1 (2026-12-19)

- **T67** dropped: the showcase keeps its desktop layout and has no phone support for now.
- **T16** `chore` Merge IconSwitch into Switch: `Switch` takes `icon` and `checkedIcon`, and `IconSwitch` is gone.
- **T17** `chore` Merge InsetSlider into Slider: `Slider` takes `variant="inset"` with `size`, `ticks` and `showMinMax`, and `InsetSlider` is gone.
- **T18** `chore` Merge Sheet into Drawer: `DrawerContent` takes `showCloseButton`, `Sidebar` opens a Drawer on mobile, and `Sheet` is gone.
- **T19** `ux` Make SegmentedControl a radio group: it is the control for one choice, with icons, vertical and full width, and `ToggleGroup` always allows several.
- **T20** `chore` Merge ColorPickerPopover into ColorField: `ColorField` takes `format`, and `ColorPickerPopover` is gone.
- **T21** `ux` Give Separator a label: the line splits around the words on any surface, and `FieldSeparator` and the Marker separator use it.
- **T22** `chore` Merge BubbleGroup into MessageGroup: `BubbleGroup` is gone.
- **T23** `chore` Merge HoverCard into Popover: `PopoverTrigger` opens on hover with `openOnHover`, and `HoverCard` is gone.
- **T24** `chore` Merge NativeSelect into Select: `NativeSelect` is gone.
- **T25** `chore` Retire AspectRatio: use the `aspect-*` class.
- **T26** `ux` Share one set of menu parts: `DropdownMenu`, `ContextMenu` and `Menubar` use the same parts, so Menubar's check marks sit at the end like the others.
- **T27** `ux` Give every field box the same states: `InputGroup`, `ComboboxChips`, `NumberField` and `ColorField` share hover, focus, error and disabled.
- **T28** `ux` Draw picker swatches with ColorSwatch: the swatches in `ColorPicker` are round like everywhere else.
- **T29** `ux` Use the real control styles in Questionnaire: its choices and text field match Checkbox, Radio and Input.
- **T30** `chore` Share one popup style: every popup reads its surface and motion from `lib/popup-styles.ts`.
- **T31** `chore` Remove ColorSelector: Studio's Colors tool uses its own card with `ColorPicker`.
- **T3** `feat` Opaque hover for ListRow (from Duet): `ListRow` takes `hover="solid"`.
- **T4** `feat` Spinner absent until delay passes (from Duet): a `delayed` `Spinner` is added to the page only after `--delay-loading`, and `useLoadingDelay` does the same for any mark.
- **T5** `bug` Darker success and warning text in light Nova (from Baton): `--success` and `--warning` reach 4.5:1 on their own tint, and `--severity-low` and `--severity-medium`, the same two colours, follow.
- **T6** `bug` Add micro size to cn merge: `cn` keeps `text-micro` beside a text colour.
- **T7** `feat` Grouped font family picker (from Duet): `FontFamilyPicker` takes titled `groups` and `onOpenChange`, draws only the rows in view, opens on the current family, and its arrow keys stop at the ends.
- **T12** `feat` Small meter with threshold mark (from Baton): `Progress` takes `threshold` and `tone="neutral"`.
- **T8** dropped: only Duet needs an icon picker, and it keeps its own.
- **T9** dropped: one use in Duet, and it overlaps the resizable handle.
- **T10** dropped: a fill field is specific to a design editor, and Duet keeps its own.
- **T11** dropped: shimmer text already exists as the `shimmer` class, and Baton keeps its other three effects.
- **T14** dropped: only a canvas app needs a ruler, and Duet keeps its own.
- **T15** dropped: only Duet needs a comment pin, and it keeps its own.
- **T32** `ux` Replace the donut with the new mark: a rounded block under a coat of glaze is now the logo in Studio and on the home page, the favicon and the app icon.
- **T33** `ux` New README banner: in the README and the guide, one drawing with the new mark replaces the two old banners, and works on GitHub's light and dark pages.
- **T34** `chore` Bring the README up to date: links, what Glaze holds at 0.7.0, how to run each app, use the package and release.
- **T43** `ux` Use three control sizes everywhere (breaking): controls take `xs` (24px), `default` (32px) and `lg` (40px), and 24, 28 and 36px in compact. `sm` becomes `xs` or `default`, `icon-sm` becomes `icon-xs` or `icon`, `mini` becomes `xs`, NumberField `md` becomes `default`, `--control-sm` becomes `--control-xs`, and the `--button-radius-sm` setting is gone; SegmentedControl and NumberField default to `default`, and Tabs and SegmentedControl are as tall as the control.
- **T44** `ux` Make compact reach every component: menu, select, combobox and sub-menu rows, command items, table headers, the Pagination ellipsis, Sidebar (rows, group label, skeleton, icon rail) and the inset Slider take their heights from the density tokens, with a new `--row-lg` (28px, 24px compact); normal density is unchanged.
- **T40** `ux` See-through highlights on every surface: hover, highlighted and open states use `--hover-fill` and chosen ones use the new `--selected-fill` (tints of the text colour) in menus, Select, Combobox, Command, sidebar, table, toggle, calendar, ListRow and more, so they read on page, card and popup in light and dark.
- **T45** `ux` Carry compact into popups: the new `Density` component sets `data-density` on its element and passes it through React context, so a select, menu, popover, dialog or drawer opened from a compact (or comfortable) area gets the same density with no props.
- **T41** `ux` Make popups stand out inside dialogs: surfaces step lighter in dark mode (card, then a popup, then a popup inside a popup) by the new `--surface-step` setting (0.04 in dark Nova, 0 in light), so a select, menu, combobox, popover and sub-menu opened from a dialog, drawer or the page stand out with no props; light is unchanged and Studio edits the step.
- **T42** `ux` Give Nova shadows for dark mode: the raised, floating and modal shadows have stronger values in dark, sub-menus use the floating shadow like their menu, a config's `elevation` can be `{ light, dark }`, and Studio keeps and exports the light and dark shadows separately.
- **T46** `ux` Show when a list has more: menus, Select, Combobox, Command and Sidebar fade the edge that has more rows and are crisp at the true start and end, with one thin quiet scrollbar; a browser without scroll-driven animations shows no fade, and `SelectContent` no longer draws scroll arrows. Menu and select rows now scroll in an element inside the content, so a padding class on the content adds to the list's own 4px instead of replacing it.
- **T47** `ux` Make ScrollArea quieter and two-way: `ScrollArea` takes `orientation` for vertical, horizontal or both with matching edge fades, and its thin bar widens and darkens on hover and drag.
- **T49** `ux` Glide the highlight in Command and Sidebar: both use the one `highlight-scope` layer menus have, so the highlight travels between rows with the pointer (and the arrows in Command) instead of each row switching its own fill; the current Sidebar page keeps its own fill, and reduced motion drops the travel.
- **T48** `ux` Make every component follow the motion rules: Dialog and AlertDialog open in 200ms and close in 150ms, Tooltip uses the fastest speed, Accordion, Collapsible and Sidebar close faster than they open (new `--duration-close-moderate`), and the Drawer, Toast, NavigationMenu and MessageScroller timings are calculated from the theme's speeds, so changing a speed in Studio changes them.
- **T36** `ux` Give every title one style: Dialog, AlertDialog, Drawer, Card, Empty and Questionnaire titles take their line height from the type tokens, have no letter-spacing and use `text-balance`.
- **T37** `ux` Replace faded text with muted: inactive Tabs and SegmentedControl options and the Sidebar group label use `text-muted-foreground`, error text in Alert and Attachment is solid `text-destructive`, and Nova's light muted text darkens from .556 to .54 so it reads at 4.5:1 on the tab track.
- **T38** `chore` Write and check the typography rules: `docs/architecture.md` says what the six sizes and three weights are for, and `check:tokens` fails on faded text, uppercase and letter-spacing other than on shortcut hints.
- **T39** `feat` Add markdown text styles: a `typeset` class (and `typeset-compact`, and `not-typeset` to leave a part alone) styles plain rendered HTML in the type tokens, headings to tables and to-dos, in comfortable, compact and right-to-left, and a reply that is still streaming never moves what is already on screen.
- **T35** `ux` Offer Inter as a second font: Studio loads Inter with its optical size axis (`@fontsource-variable/inter/opsz.css`), an exported theme imports the font and the dialog says what to install, and the package README has a "Use Inter" section; Nova stays on Geist with no Inter in its bundle.
- **T50** `bug` Mark eight more components as client components: components that use hooks, context or event handlers (`AlertDialog`, `Carousel`, `Chart`, `Combobox`, `Field`, `InputOTP`, `NavigationMenu`, `Popover`, `ToggleGroup`) start with `"use client"`, so a Next.js server component can import them, and `check:tokens` fails when one is missing.
- **T54** `bug` Make Studio's CSS export win over Nova: a theme exported from Studio as CSS shows its own values in a project that uses `ThemeProvider`, in light and dark, whether it is imported before or after Glaze; an override written after the export now needs a selector as heavy, not a plain `:root`.
- **T53** `bug` Make Studio's Advanced panel reachable: Studio's side panel has an Advanced button that opens every colour, type, shape, shadow and motion setting, and the ones there that could not be edited, reset or exported to a config now can; Success and Warning still go wrong in the config (T70).
- **T57** `bug` Line up icons in the Sidebar's icon rail: in the collapsed Sidebar the icons of small, default and large rows share one centre, an avatar or logo in a large row keeps its full size, and labels fade out instead of being cut off.
- **T56** `ux` Show hover on dark outline Buttons: on a light fill in dark mode, an outline `Button` shows its hover and open states and keeps its text readable; elsewhere it looks the same.
- **T55** `ux` Give NavigationMenu a token shadow: the `NavigationMenu` popup has the same floating shadow as every other popup, so a theme changes it too, its unused classes are gone, and `check:tokens` fails on a bare `shadow`.
- **T52** `feat` Give Combobox a control size: `ComboboxInput` and `ComboboxChips` take `size` (`xs`, `default` or `lg`) like `Select`, and their chips and buttons shrink to fit; in compact the default chips box is 28px like the other controls, not 31px, and its text is 16px on touch.
- **T58** `chore` Give the looping animations a token: the Spinner, Skeleton, InputOTP caret and toast loading icon take their speed from the theme's ambient motion setting, the same in Nova as before; under reduced motion the Spinner pulses instead of turning.
- **T70** `bug` Keep Success and Warning in config exports: Success and Warning set in a config change those two colours, not Low and Medium severity, and configs from 0.3.0 or earlier still load; a file Studio already exported comes out right after the project updates Glaze.
- **T69** `bug` Keep light chart colours out of dark: a chart colour changed only for light stays out of dark, on a dark page and in a dark area of a light one; Nova's own charts look the same.
- **T68** `bug` Name the format in Studio's CSS export: CSS exported from Studio starts with the same line as the CLI's, naming the theme format and the Glaze version it was made for.
- **T74** `ux` Remove the empty row under Combobox chips: the empty text entry stays on the last chip's line, so no blank row shows at any width or size; it grows with what is typed and takes its own line only when the text needs one.
- **T73** `ux` Centre the icon rail in compact: in compact, every icon, avatar and logo in the collapsed Sidebar sits in the middle of its button; normal density is unchanged.
- **T71** `bug` Stop Studio's top bar overlapping: nothing in the top bar overlaps from 800px up: the theme name field gives way first, and the ⌘S hint hides below 1024px.
- **T72** `bug` Show in-between weights in Advanced: a weight between the hundreds, which Tone makes (450, 550, 650), shows as its own chosen option.
- **T60** `ux` Add the purple top bar: every showcase page has the new purple bar, with the logo, the light or dark button, an info popover that copies the install command, and Customize, which opens Studio.
- **T61** `feat` Give every component a small demo: each of the 72 components has a small live demo, sized for its place in the new showcase grid; the overview shows them from T62.
- **T62** `ux` Show all components in one grid: the showcase opens on all 72 components as live demos in nine sections that open and close; each cell opens its page, and going back returns to the same place.
- **T63** `chore` Sort the stories into groups: every story belongs to one group (Variants, Sizes, States or Compositions), and lint fails when one does not.
- **T64** `ux` Make the component page one scroll: each component has one centred page with a back button, previous and next arrows, the import line to copy, and its stories as Variants, Sizes, States and Compositions; the side panel is gone.
- **T65** `feat` Search components from the top bar: search in the top bar of both pages: `/` starts it, the arrows and Enter finish it, and other libraries' names work too ("modal" finds Dialog).
- **T66** `feat` Show similar components in search: when a search finds one to three components, up to three close ones show under "Similar" in the same list.
- **T80** `ux` Refine the showcase pages: the grid sits in one framed column with one example per cell, a side panel jumps to each section, and "Editor panels" replaces "Color & type" at the end; on a component page every section has one or two equal columns, and each example is in a frame with a label that says what it shows and the prop that does it.
- **T83** `chore` Clean up and speed up the showcase: one list of components feeds the grid, the side panel, the arrows and search; unused demos, packages and code are gone; the chart library loads by itself, and shared code comes in far fewer files.
- **T84** `ux` Match the showcase's logo to the home page: a 32px mark and "Glaze" in 16px bold, in the same font.

## 1.0 (2026-12-12)

- **T2** `chore` Decide what Glaze 1.0 means: Amit decided that Glaze is already v1, because the library, Studio and the showcase all exist.
- **T13** `bug` Components that break in right-to-left (from doctors-template-website): the Switch thumb now travels the other way under `dir="rtl"`, the arrows of Breadcrumb, Pagination, Carousel, DataTable, DropdownMenu and ContextMenu mirror, and the Carousel buttons use logical insets. `e2e/rtl.spec.ts` checks the ten components the site uses.
- **T1** `chore` Set up the project: done before the move to this layout, with a Turborepo monorepo of React packages and apps and `npm run check:tokens && npm run check:catalog && npx turbo lint typecheck build` as the check.
