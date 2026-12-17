# Changelog

## Unreleased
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

## 1.0 (2026-12-12)
- **T2** `chore` Decide what Glaze 1.0 means: Amit decided that Glaze is already v1, because the library, Studio and the showcase all exist.
- **T13** `bug` Components that break in right-to-left (from doctors-template-website): the Switch thumb now travels the other way under `dir="rtl"`, the arrows of Breadcrumb, Pagination, Carousel, DataTable, DropdownMenu and ContextMenu mirror, and the Carousel buttons use logical insets. `e2e/rtl.spec.ts` checks the ten components the site uses.
- **T1** `chore` Set up the project: done before the move to this layout, with a Turborepo monorepo of React packages and apps and `npm run check:tokens && npm run check:catalog && npx turbo lint typecheck build` as the check.
