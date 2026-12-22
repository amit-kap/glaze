# Glaze: product brief

What Glaze is and how it must behave. Kept current: a change in behaviour updates this file in the same change.

## User and problem

Designers and developers who build React products together, on shadcn/ui and Tailwind CSS 4 stacks.

Designers shape a theme in Glaze Studio. Developers install the library and ship that theme.

Glaze is a React component library built on shadcn/ui and Base UI, themed entirely through CSS custom properties. One set of shared settings applies to every component, so restyling happens in one place.

## First-version outcome

Glaze 1.0 means a team restyles every component from one place and ships the result.

## Main flow

1. The designer opens Glaze Studio at https://glaze.amitkap.com/studio and starts a theme from Nova.
2. They edit settings and see the changes on the real components, in light or dark.
3. They choose Export and download the CSS, `glaze.config.json` or a theme file.
4. The developer runs `npx @amit-kap/glaze init` (or `npm install @amit-kap/glaze`) in a project with React 19 and Tailwind CSS 4.
5. They apply the theme with `npx @amit-kap/glaze init --config glaze.config.json`.
6. They import components, for example `@amit-kap/glaze/components/button`, and every component follows the theme.

## Included

- The Glaze library in `packages/ui`: components on Base UI, following shadcn/ui conventions.
- Components that exist only in Glaze, such as `RevealButton`.
- One component per job. `Switch` takes icons, `Slider` has an inset look, `Drawer` is every panel that slides in, `Popover` opens on a click or on hover, `Select` is the one select and `ColorField` the one colour field. `SegmentedControl` picks one of a few and is a radio group; `ToggleGroup` turns on several.
- A `SegmentedControl` option takes `attrs` for its radio: DOM attributes such as `id`, `aria-label` and `data-testid`, handlers, `ref` and `render` (to draw the radio through a tooltip trigger). The radio's role, tab order, value, checked and disabled state stay the component's. `itemClassName` classes every option, and a class from either replaces the option's default size, so an icon rail sizes its items without child selectors: `size-8` is 32px in either density, a 40px rail with `p-1` on the track.
- A theming model of shared settings plus named adjustments for exceptions.
- Light and dark modes, and comfortable and compact density, combined freely. Density never draws a half-pixel edge: the sizes of switches, checkboxes, radios and slider thumbs are rounded to whole pixels.
- Three control sizes, with the same names everywhere: `xs` 24px with caption text, `default` 32px and `lg` 40px with body text; in compact density 24, 28 and 36px. Button, Toggle, ToggleGroup, Input, Select, Combobox (`ComboboxInput` and `ComboboxChips`), Tabs, SegmentedControl, NumberField, InputGroup and RevealButton take `size="xs" | "default" | "lg"` (Button, Toggle and RevealButton also `icon-xs`, `icon`, `icon-lg`), `default` is the default for all of them, and a row of them at one size lines up. Tabs and SegmentedControl are as tall as the control, with the tabs inside smaller by 2px (4px at `lg`) of padding. Text entry stays 16px on touch at every size. A Combobox is as high as a Select of the same size, and its clear and chevron buttons, chips and chip-remove buttons shrink with it; `ComboboxChips` is a least height, so it grows once its chips wrap. There is no `sm`, `icon-sm` or `mini`. `--control-height` still sets the default size, `--control-xs` and `--control-lg` follow it. The chips' text entry is as wide as its text and takes a line of its own only when the text needs one, so an empty one leaves no blank row (a browser without `field-sizing` keeps the 64px entry).
- Compact reaches every row and control, not only buttons and inputs. `--row-lg` is one spacing step under `--control-md` (28px, 24px compact), with `h-row-lg`; menu, select, combobox and sub-menu rows, `SidebarMenuButton` `sm` and the sidebar sub-button use it. Rows sized by text plus padding use the `row-fit` utility, so a one-line row is exactly that tall and a row whose text wraps grows. Command items, the Sidebar group label and menu skeleton are `--control-md` (32px, 28px compact), a table header is `--control-lg` (40px, 36px), a DataTable `compact` header is `--row-lg`, `SidebarMenuButton` `lg` is `--control-lg` plus two steps (48px, 44px), the Pagination ellipsis matches the page buttons, and the icon-collapsed sidebar is a control plus the group padding wide (48px, 44px). In that rail every row, whatever its size, puts its leading icon in the middle of its button, so all share one centre, and its label fades out: at normal density the icon stays where it was, in compact it slides 2px to centre in the 28px button; a leading element that is not a plain icon (avatar, mark) should be 32px wide, and the row never squeezes it (`e2e/sidebar-rail.spec.ts`). The inset Slider is sized from its thumb, a whole number of `--control-unit` steps rounded to an even pixel count (16, 20 and 24px; 14, 18 and 22px compact). Group headings inside menus stay text-sized. Text sizes, padding and gaps do not change with density. Normal density is pixel-identical to before.
- `Density` sets compact or comfortable for an area, popups included. `<Density value="compact">` renders a `div` (or your element, with `render`) with `data-density` and passes the value through React context, which crosses portals, so a select, combobox, menu and sub-menu, context menu, menubar, popover, tooltip, dialog, alert dialog, drawer, navigation menu viewport and the mobile sidebar opened from inside it carry the same density with no props. Without a `Density` above, a popup gets no attribute and inherits from where it mounts, as before. The nearest `Density` wins over `PortalContainer`, and a `data-density` set on the popup content wins over both. A plain `<div data-density="compact">` still works for content that stays in place but does not reach popups, because React cannot see it; use `Density`. On `<html>` or `<body>` the attribute does reach popups, since they mount inside. Toast is a page-level surface and keeps the page density.
- Surfaces have a fixed ladder of levels, each one `--surface-step` of OKLab lightness above the one it opens from. Level 0 is the page (`--background`); level 1 is a card, dialog, alert dialog or drawer (`--card`, or a theme's own `--popover`); level 2 is a popup (popover, select, combobox, menus, navigation menu panel), wherever it opens from; level 3 is a popup opened from a popup (a sub-menu, a select inside a popover), and deeper ones stay at 3. A dialog or drawer is always level 1, also when opened from a popup. The level passes through React context (`usePopupScope` in `lib/popup-scope`), so no popup takes a prop, and each popup's own element carries `data-surface="1" | "2" | "3"`; on that element `--popover` is the colour of its level, so `bg-popover` inside a popup (a Select's scroll buttons, a Command) matches it. Tooltip keeps its inverted colours and has no level; toast is unchanged. `--surface-step` is a theme input per mode: Nova light 0, so light looks as it always did, and Nova dark 0.04, which gives page .145, card .205, popup .245 and popup in a popup .285. A theme that sets `--popover` itself keeps it as the base the popup levels are derived from. Studio edits the step, light and dark apart.
- Shadows (`--elevation-raised`, `--elevation-floating`, `--elevation-modal`) have a value per mode. Nova's dark values are the light geometry with more alpha (0.5, 0.6, 0.7) so they show on dark surfaces; a sub-menu uses the floating shadow like its menu, and so does the NavigationMenu popup. A theme config sets `elevation` for both modes, or `{ light, dark }` for each, and Studio edits and exports the two separately: a saved theme with one set of values keeps it in both modes. Studio's shadow editor is in the Advanced panel.
- Side panel fields (colour, font, gradient, number, section header buttons, icon buttons) are `xs`. `data-control-size="md"` (or `"lg"`) on a container makes every `xs` control inside it as tall as a default (or large) one, and `--panel-padding` and `--property-row-gap` set the panel section header padding and property row spacing.
- A list that scrolls shows when it has more: menus (dropdown, context, menubar and their sub-menus), Select, Combobox, Command and Sidebar content use the `scroll-list` utility, which fades the top and bottom edge where rows are cut off (a bit less than one row, `--row-lg` times 0.75, growing over one row of scrolling) and leaves the true start and end crisp, with one thin scrollbar (`scrollbar-quiet`: no track, thumb `--selected-fill`) that takes room only when the list overflows. A row that keyboard navigation, typeahead or focus scrolls into view stops one fade clear of the edge. In a menu and in Select the popup keeps its surface and animation and an inner element scrolls, so the fade never touches the popup's own fill, ring or corners; `SelectContent` no longer draws scroll arrows. A browser without scroll-driven animations shows no fade, for every `scroll-fade` utility (it used to keep both edges faded). The fade follows the scroll position, not time, so reduced motion leaves it as it is.
- `ScrollArea` takes `orientation`: `vertical` (the default), `horizontal` or `both`. It draws the bars for that orientation (and a corner when both) and fades the edges of the axes that scroll, crisp at the true start and end and correct in right-to-left (the vertical bar sits on the inline end). The bar has a 10px grab area, a transparent track and a thumb of 4px at rest and 8px while the bar is hovered or pressed, in `--scrollbar-thumb` and a darker `--scrollbar-thumb-hover`; it shows only where there is overflow. `ScrollBar` stays exported, and one added by hand for an orientation the area already draws renders nothing.
- A `--list-gap` theme input (default 0, rows touch) for the gap between rows of Command lists, menus and lists of `ListRow`; the `list-stack` utility applies it.
- Hover, keyboard highlight and open states are `--hover-fill` and persistent choices (pressed, selected, current, range) are `--selected-fill`, both tints of the text colour that read on page, card and popup in light and dark; a selected row stays at `--selected-fill` when hovered. Resting fills (muted, secondary) are unchanged. An outline `Button` takes its hover and open tint from its own text colour, so the change shows (0.02 of OKLab lightness or more) on page, card, popup levels, the fills and a light fill with dark text, in light and dark, with the text at 4.5:1 or more.
- Command and Sidebar draw their highlight like menus do: one layer per list that glides to the current row. In Command the layer follows cmdk's selected row (pointer and arrows) and stays on the right row while the list is filtered or scrolled; with no match there is no layer. In Sidebar each of the header, content and footer is one list and the layer follows the row under the pointer (menu buttons and sub-buttons that are not the current page, not disabled and not outline); the current page keeps `--selected-fill` and takes no second tint when hovered. A `SidebarMenu` outside those three keeps its own hover fill. Touch never lights a row, and reduced motion drops the travel.
- `ListRow` hovers see-through, or opaque with `hover="solid"`. `Progress` marks a limit with `threshold` and has a quiet `tone="neutral"`. `FontFamilyPicker` takes a flat list or titled groups, and opens thousands of families at once.
- The titles of Dialog, AlertDialog, Drawer, Card, Empty and Questionnaire take their line height from their size's token (`text-title` and `text-body` carry `--type-*-leading`), have normal letter-spacing and use `text-balance`, so a theme's Title leading moves every title at that size. Dialog's header gap is 4px (its title line is 24px, not 16px) and its close button sits at the title's first line.
- Text follows the rules in `docs/architecture.md` ("Typography"): two text colours with no opacity step, no uppercase or other case transform, no `leading-*` except `leading-none`, and no letter-spacing except `tracking-shortcut` on keyboard hints. `npm run check:tokens` fails on any of them in the library, the stories, the showcase and Studio, and also on inline style objects with physical sides or literal sizes and on literal custom-property and z-index classes.
- Components that use hooks, context or event handlers start with `"use client"`, so they import into a Next.js server component; `npm run check:tokens` fails when one does not (decision 58).
- Geist is Nova's font and nothing in Nova's bundle loads Inter. Inter is the supported second font, loaded from `@fontsource-variable/inter/opsz.css` (family "Inter Variable" with its optical size axis). Studio loads it that way, and a theme exported from Studio with a bundled font other than Geist writes the `@import` (and the config `fonts` entry) and the export dialog says which package to install. `packages/ui/PACKAGE_README.md` ("Use Inter") says how to switch by hand.
- Status text reads at 4.5:1 or more on its own tint in light Nova.
- Text is never a faded colour. Inactive Tabs and SegmentedControl options and the Sidebar group label use `text-muted-foreground`; the Alert error description and the Attachment error line use solid `text-destructive`. Each reads at 4.5:1 or more on its own surface in light and dark Nova (`e2e/text-contrast.spec.ts`). Nova's light `--muted-foreground` is `oklch(0.54 0 0)`.
- A `--motion-ambient` duration (1600ms, one loop cycle) and an `animate-breathe` utility (opacity 1 to 0.3, alternating) for working and live indicators; `StatusDot` busy uses it. The loop is a fade, so reduced motion keeps it running, like the Skeleton pulse and the InputOTP caret blink.
- Every component follows the motion table in `docs/development.md`. Dialog and AlertDialog fade in over `--duration-fade-moderate` (200ms in Nova) and out over `--duration-exit-moderate` (150ms), slower than menus, Select, Combobox, Popover and Tooltip, which use the fast speed. Accordion, Collapsible and the Sidebar's width, offcanvas slide, rail, group label and menu buttons open over `--duration-moderate` and close over the new `--duration-close-moderate` (moderate times `--motion-exit-scale`, 150ms), which moves, so reduced motion stops it. `--toast-duration`, `--toast-stack-duration`, `--message-scroller-duration`, `--drawer-duration`, `--drawer-release-duration` and `--navigation-menu-duration` are formulas on `--motion-moderate` or `--motion-slow` (the same milliseconds in Nova), so a theme's speeds, Studio's Motion choice and a preview frame that sets `--motion-slow` move them; a theme that sets one outright still wins. Looping marks follow `--motion-ambient`: Spinner and the toast loading icon turn once per `--loop-spin-duration` (1000ms in Nova), Skeleton pulses once per `--loop-pulse-duration` (2000ms) and the InputOTP caret blinks once per `--loop-blink-duration` (1250ms). Under reduced motion the turn stops and the Spinner pulses instead, so it still shows loading; the Skeleton pulse and the caret blink are fades and keep running.
- A `--delay-loading` theme input (150ms) and a `loading-delay` utility that keeps a loading mark invisible for that long, then fades it in; `Spinner` takes `delayed` to stay off the page until then, so nothing is announced either (off by default; the `useLoadingDelay` hook does the same for any mark) and `label` for its accessible name (default "Loading").
- Nova's mono stack is `Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace`, so code and data use the same face on every Mac, Windows and Linux machine.
- Dense row heights `--row-md` (22px at the 4px spacing unit) and `--row-sm` (20px), derived from the spacing unit and scaled by density in whole pixels, with `h-row-md` and `h-row-sm` utilities. They are separate from the control heights; no component uses them yet.
- Scoped theming: a custom theme can apply to one section of a page.
- Nova, the one built-in theme.
- Glaze Studio: files page, templates (Nova, Folio, Volt), Archive, side panel, Advanced panel (every colour, type, shape, shadow and motion setting), preview screens, theme library, Reset all and Export.
- A settings catalog in `packages/ui/src/theme/catalog.ts` that Studio, Storybook and the CSS export all read.
- A purple top bar on every showcase page, the same in light and dark: the logo (goes home), the light or dark button, an info button (the Glaze version, GitHub, the install command with a copy button, and the prerequisites) and Customize, which opens Glaze Studio (`docs/showcase.md`).
- A showcase that opens on a grid of every component: nine sections that open and close, each component a live demo whose cell opens its page, in one centred column up to 1536px wide. A side panel on every page is a tree: Introduction and Showcase (the grid), then Typography and Colors, then each section with its components, each opening its page (a sheet on phones; always visible on wider screens). Every component but Chart and Data Table, and Typography and Colors, are playgrounds (`docs/showcase.md`): a preview, a panel of controls, the code for what it shows and an address that holds the settings, in place of the stories. A playground page, like the component page that the others keep, is one centred column: the title with previous and next arrows that go through all of them, the description, the import line with a copy button, then the playground, or on a component page the stories as Variants, Sizes, States and Compositions. Search in the top bar (`/` or a click) finds a component by its name or another library's name for it, and works by keyboard alone; with three matches or fewer it also shows up to three similar components. It is hidden on phones until they have their own layout. Storybook has a story for every component.
- The CLI: `npx @amit-kap/glaze init`, with `--mode`, `--density`, `--config`, `--css` and `--entry`.
- Colours are per mode: one changed only for light leaves dark as it was, charts included, on a whole dark page and in a dark area of a light one.
- A config sets Success and Warning as colours of their own, apart from Low and Medium severity. A config from 0.3.0 or earlier, which set severity through those two names, still loads (decision 63 in `docs/decisions.md`).
- A home page for the whole site at https://glaze.amitkap.com.
- The home page and the Showcase overview are pre-rendered HTML, readable without JavaScript, and the site serves `llms.txt` and `llms-full.txt` (every component: import, variants, parts and a short example) for agents.
- `typeset` styles plain rendered HTML (markdown output, a chat reply) with no classes on the elements inside: h1 to h6 (h1 the heading size, h2 the title size, h3 to h6 running size, so a reply never shouts), paragraphs, bold, italic, struck text, links, nested lists, to-dos (GFM, with or without `task-list-item`), quotes, inline code, code blocks, tables, rules, images, keys and definition lists. Every value is a token (six sizes, three weights, `--foreground`, `--muted-foreground`, the border, muted fill and radius, the spacing step), all on the 4px grid. `typeset-compact` takes caption-size text and tighter space; `data-density` changes only the to-do box. `not-typeset` on a part leaves it alone, so a real Glaze component can sit inside. It works in right-to-left through logical properties. Streaming is a requirement: space goes only above a block, lines wrap plainly, no rule looks ahead, a tight list and a loose one take the same space, and a table's columns come from its first row, so text that is still arriving never moves what is already drawn. Shipped as `styles/typeset.css` inside `base.css` and `globals.css`; a Tailwind utility on an element still wins. Showcase tile, Storybook stories and `e2e/typeset.spec.ts` check it.

## Excluded

- No sync across machines, hosted theme libraries or accounts until a backend exists.
- Studio sign-in is a mock: it stores a name and email in the browser only.
- No switching between several themes inside a running app.
- No import of arbitrary CSS into Studio.
- No named themes beyond Nova; a saved theme that named another one opens against Nova.

## Later

- The open items in `backlog.md`: N1-N4 new components, F1-F8 component fixes and gaps, T1-T6 tokens and theme settings.
- `backlog.md` lists no milestones yet.

## Acceptance criteria

These hold for every change.

1. Every colour, radius, size, type, shadow and motion value is a token, and `npm run check:tokens` passes.
2. Every duration and easing comes from a motion token; no literal timings and no `transition-all`.
3. Every editable setting is in `packages/ui/src/theme/catalog.ts`, and `npm run check:catalog` passes.
4. A new public import path is listed in `scripts/glaze-build.mjs`.
5. Every new component has a `<component>.stories.tsx`, a tile in `apps/showcase/src/tiles.tsx` and a cell in `apps/showcase/src/cells`.
6. Studio uses only what is in the latest published release.
7. `npx turbo lint typecheck build` passes before a change lands on `main`.
8. Every component works in light and dark and in both densities.
9. Under reduced motion, fades keep running and movement stops.
10. Exported CSS reproduces the Studio preview and needs no runtime code, provider or attribute. It wins over Nova's values imported before or after Glaze, with or without `ThemeProvider`, in light and dark.
11. Action colours read `--primary`; only brand-identity surfaces read `--brand`.
12. Exported CSS starts with a comment naming the theme format and the Glaze baseline.
13. A theme can be saved, exported as a file and reopened in Studio with the same result.
14. Merges to `main` are squash merges.
15. Every component works under `dir="rtl"`: sides use logical utilities (`ms-`, `pe-`, `inset-s`, `text-start`), and a transform or arrow that has a direction mirrors with `rtl:`. `e2e/rtl.spec.ts` checks it.

## Success test

Personal track: do I actually use it? Duet and the personal website both depend on it.

No users, adoption numbers or case studies exist yet, so none are claimed.

## Open

1. Decided 2026-12-12 (Amit): Glaze is already 1.0, because the library, Studio and the showcase all exist.
2. Decided 2026-12-18 (Amit): Studio's Advanced panel stays, and opens from the side panel.
3. Decided 2026-12-12 (Amit): none. v1 is what exists, so `M1` is closed.
