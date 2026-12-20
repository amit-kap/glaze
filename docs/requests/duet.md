# Requests from Duet

Full detail of Glaze backlog items that came from Duet (`~/Personal/Projects/duet`). The backlog line holds the summary; this file holds what, where in Duet, why, and the suggested API or fix. Search it by ID; don't read it whole.

"Where" paths are in the Duet repo. Duet's own copies (candidates in `src/renderer/ui/glaze-candidates/`, tokens in `glaze-candidates/tokens.css`) are swapped for the Glaze version when a release has it.

## N1 Grouped font family picker

_Duet catch-up 1.9, moved here 2026-12-03._

- **What:** a font family picker for long lists in titled groups (Duet: "On this Mac", about 190 families, then "Google Fonts", about 1,960). The list is virtualized, so it opens at once and draws only the rows in view, each in its own typeface with the interface font behind it. On opening, the current family is marked (check), highlighted and scrolled to the middle; with a null value nothing is highlighted and the list starts at the top. ArrowDown and ArrowUp move one family at a time across the groups and stop at the ends; the first family of a group, reached going up, brings its label into view. Typing filters every group (case-insensitive substring) and drops empty groups; "No fonts found" when nothing is left. Only Enter or a click chooses.
- **Where:** `src/renderer/ui/glaze-candidates/grouped-font-family-picker.tsx`, used by the Text section (`src/renderer/editor/properties/sections/TextSection.tsx`). Demo: `#/dev/font-picker`. Tests: `tests/e2e/font-picker.spec.ts`, `tests/unit/candidates/grouped-font-family-picker.test.ts`.
- **Why:** BACKLOG T1 (SPEC 8.7 item 11): every system font plus Google Fonts. Glaze's `FontFamilyPicker` (0.5.0) takes one flat `families` list: it has no groups, renders every option (2,000 rows, each in its own face), and scrolls the current family to the edge of the list rather than the middle. Its search, "No fonts found", check mark, highlight of the current family and arrow keys are kept as they are, from Glaze's `combobox`.
- **Suggested API:** fold into `FontFamilyPicker`: a `groups?: { label, families }[]` prop beside `families`, an `onOpenChange`, and virtualization when the list is long, with `filterFontGroups(groups, query)` exported. The candidate uses `react-virtuoso` (Duet's pick, SPEC 3.1) inside Glaze's `ComboboxList` as the scroll parent, with Base UI's `virtualized`, `filteredItems` and item `index`; Glaze would either take that dependency or use `@tanstack/react-virtual` as Base UI's own virtualized example does. Group labels are plain rows (`role="presentation"`) because a virtualized list cannot wrap its rows in `Combobox.Group`; Glaze may want a `ComboboxLabel` that works outside a group. The popup opens without Glaze's 95% zoom (`data-open:zoom-in-[1]`): Virtuoso measures its rows' place in the list with `getBoundingClientRect`, which the zoom shrinks, so the rows drawn were off by 5% of the scroll position (DECISIONS 231). A Glaze version could instead skip the zoom when the list is virtualized.

## N2 Icon picker

_Duet catch-up 1.10, moved here 2026-12-03._

- **What:** an icon picker for a long list of icons, such as a whole icon set (Duet: Lucide, 2,123 icons). A popover that opens above its button: a search field (focused on opening) over a grid of square icon cells, eight to a row, a fixed size so it does not jump while filtering. The grid is virtualized, so it opens at once and draws only the rows in view. The search field keeps the focus; ArrowLeft, ArrowRight, ArrowUp and ArrowDown move a highlight across the grid and stop at the ends, the grid scrolls to keep the highlight in view, Enter chooses the highlighted icon and a click chooses any. The highlighted icon's name is shown on one line under the grid. Search ignores case and separators (`chevron down`, `chevrondown` and `ChevronDown` find `chevron-down`) and ranks names that start with the text, then names that hold it, then keywords (so `home` finds `house`); "No icons found" when nothing matches. A `loading` prop shows Glaze's spinner in place of the grid.
- **Where:** `src/renderer/ui/glaze-candidates/icon-picker.tsx`, used by the toolbar's Insert icon button (`src/renderer/editor/panels/InsertIcon.tsx`). Demo: `#/dev/icon-picker`. Tests: `tests/e2e/insert-icon.spec.ts`, `tests/unit/candidates/icon-picker.test.ts`.
- **Why:** BACKLOG A1 (SPEC 7.7 item 7). Glaze has no icon picker, and its `combobox` and `command` are lists of rows, not a grid, with no way to arrow across and down in one.
- **Suggested API:** `components/icon-picker` exporting `IconPicker` (`icons: { name, icon, keywords? }[]`, `onSelect(name)`, `open`, `onOpenChange`, `loading`, `placeholder`, `emptyText`, `children` as the trigger) and the pure `searchIcons(icons, query)` and `moveHighlight(index, key, count)`. Built on Glaze's `popover`, `input-group` and `spinner`, with `react-virtuoso` (Duet's pick, SPEC 3.1) for the rows of the grid; Glaze would take that dependency or use `@tanstack/react-virtual`. The search field keeps the focus and the grid is not a Base UI composite: the cells are buttons outside the tab order, named by the icon, and the field points at the highlighted one with `aria-activedescendant`. A tooltip per cell was left out: a virtualized grid has few cells at a time and a tooltip would not follow the keyboard, so one line under the grid shows the highlighted name.

## N3 Row separator

_Duet catch-up 1.11, moved here 2026-12-03._

- **What:** a horizontal 1px line between two stacked areas that is dragged up and down to set the height of the area above it. It looks like Glaze's `ResizableHandle` at rest (the `bg-border` line, the `bg-ring` focus colour) with an 8px hit area centred on the line and a `row-resize` cursor over it. It is a `role="separator"` with `aria-orientation="horizontal"` and `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, focusable; ArrowUp and ArrowDown move it by `step`, Home and End go to the limits, a double-click calls `onReset`, and `disabled` keeps the line but takes away the drag, the focus and the cursor. The owner holds the height, so the upper area can be content-sized until the first drag.
- **Where:** `src/renderer/ui/glaze-candidates/row-separator.tsx`, used between Pages and Layers (`src/renderer/editor/panels/PagesLayersSplit.tsx`). Demo: `#/dev/row-separator`. Tests: `tests/e2e/pages-layers-separator.spec.ts`, `tests/unit/candidates/row-separator.test.ts`.
- **Why:** BACKLOG U13 (SPEC 8.4 item 8). `ResizableHandle` works only inside a `ResizablePanelGroup`, whose panels always share the whole group, so one that is as tall as its content until dragged, clamped to measured limits, cannot be told apart from a fixed split.
- **Suggested API:** `components/row-separator` exporting `RowSeparator` (`value`, `min`, `max`, `step`, `label`, `onChange(value)`, `onReset`, `disabled`) and the pure `clampSize(value, min, max)` and `sizeAfterKey(key, value, { min, max, step })`. Or, in `resizable`, a vertical handle that works without a group.

## N4 Fill field

_Duet catch-up 1.12, moved here 2026-12-03._

- **What:** one fill in a property row: a swatch and the fill's value in a bordered group that looks like `ColorField` (the hex code and an opacity field for a solid colour, the kind's name for a gradient, the file name for an image). The swatch opens a popover whose first line is a segmented control that chooses the kind of fill (Solid, Gradient, Image), with that kind's editor below it: `ColorPicker`, `GradientEditor`, or a size select and a Replace image button. The popover stays open while the kind changes. The owner keeps the value: a kind that is chosen is reported as `onTypeChange`, and the owner passes the converted value back.
- **Where:** `src/renderer/ui/glaze-candidates/fill-field.tsx`, used by the Fill section (`src/renderer/editor/properties/sections/FillSection.tsx`). Demo: `#/dev/fill-field`. Tests: `tests/e2e/properties-fill.spec.ts`, `tests/e2e/glaze-controls.spec.ts`, `tests/unit/candidates/fill-field.test.ts`.
- **Why:** BACKLOG U16 (SPEC 8.7 item 5). `ColorPicker` and `ColorField` know only a solid colour, and `ColorField`'s popover takes no content from its caller, so the kind of fill could only sit in the row, outside the picker.
- **Suggested API:** `components/fill-field` exporting `FillField` (`value: { type: 'solid', color } | { type: 'gradient', gradient } | { type: 'image', name, src, size }`, `onValueChange(value, { reason, color? })`, `onValueCommitted`, `onTypeChange(type)`, `onImageReplace`, `imageSizes`, `disabled`) and the pure `fillText(value)`, `readHexCode(text, alpha)` and `hexDigits(color)`. Or, smaller: a slot above the picker in `ColorField`'s popover, and a `ColorField` that takes its own swatch and read-only text.

## F1 The code block copies only through `navigator.clipboard`

_Duet catch-up 2.15, moved here 2026-12-03._

- **What:** `CodeBlock`'s copy button calls `navigator.clipboard.writeText` and, when it is refused, does nothing: no copy, no `onCopy`, no error. There is no way to give it another way to copy.
- **Where:** `src/renderer/mcp/ConnectDialog.tsx` (`Snippet`) uses `CodeBlock` with `copyable={false}` and keeps its own copy button beside it, which copies through main (`clipboard:write`) and shows the "Copied" toast.
- **Why:** an Electron app that denies every permission request (Duet's session, `src/main/security/harden.ts`) refuses the clipboard write: "Write permission denied".
- **Suggested API:** a `copy?: (text: string) => Promise<void> | void` prop that replaces the clipboard write, with `onCopy` called after it; or call an `onCopyError` when the write is refused.

## F2 The highlight layer keeps a list scrollable to where it last was

_Duet catch-up 2.16, moved here 2026-12-03._

- **What:** `useHighlightLayer` keeps the `::after` layer at the last row's offset (`--highlight-y`) when no row is lit, so it can fade out there. The layer is absolutely placed inside the scrolling list, so it still counts toward the list's scroll height. When a search then leaves only a few rows and none is highlighted, the list stays scrollable down to the old row (seen: two rows, 56 px tall, with a scroll height of 1,924 px), and a list scrolled there shows nothing.
- **Where:** the grouped font family picker (1.9) scrolls its list to the top on every new search, as Base UI does for the lists it scrolls itself.
- **Why:** found in T1 (DECISIONS 231).
- **Suggested fix:** clip the layer to the rows (for example `contain: paint` on a wrapper of the layer), or move it to the first row when it fades out.

## F3 No size for a whole panel's controls, and no spacing props on the section and the row

_Duet catch-up 2.17, moved here 2026-12-03._

- **What:** `NumberField`, `Button`, `SelectTrigger` and `Input` take a size, but `ColorField`, `FontPicker`, `GradientEditor` and the stop row inside it are fixed at `control-sm` (24px), so there is no size prop that makes every control of a panel 28px (`control-md`). `PanelSection` has a fixed header (`h-control-lg`, `ps-1 pe-2`, a `control-sm` trigger) and `PropertyRow` fixed 4px gaps, with no props or tokens for either. `GradientEditor`'s own rows keep a 4px gap (`flex gap-1`).
- **Where:** `src/renderer/editor/properties/PropertySection.tsx` (a `PropertySection` and a `PropertyRow` that set the header padding and the 8px gaps with child selectors on `data-slot`), and `PANEL_CONTROLS` in `src/renderer/editor/panels/RightPanel.tsx` (`[--control-sm:var(--control-md)]` on the sections' container, so every `control-sm` inside is 28px). BACKLOG U14, DECISIONS 272.
- **Why:** U14 (SPEC 10.2 rule 3): 28px rows and 12px panel padding in the right panel, as the left panel has since U11, with Glaze tokens only.
- **Suggested fix:** a `size` (or a `density` scope) that a container sets for all controls inside it, and `PanelSection` and `PropertyRow` reading their padding and gap from tokens (`--panel-padding`, `--row-gap`).

## F4 The alignment grid has one size, and a toggle group has no full-width mode

_Duet catch-up 2.18, moved here 2026-12-03._

- **What:** `AlignmentGrid` is always 72px (24px cells in a `w-fit` grid) with no size or fill prop, so it cannot fill a column of a form grid. `ToggleGroup` has no option for filling its container with equal items; Duet passes `w-full` to the group and `flex-1` to each item through `className`.
- **Where:** `src/renderer/editor/properties/sections/LayoutSection.tsx` (the alignment grid in column 1 of the Layout grid, and the Row / Column control across both columns). BACKLOG U15, DECISIONS 273.
- **Why:** U15: the Layout section's rows sit on two equal columns; the grid leaves part of its column empty.
- **Suggested fix:** a `fill` (or `size`) prop on `AlignmentGrid` that lets the cells share the width, and a `fullWidth` prop on `ToggleGroup` that makes the items equal.

## F5 No dense list row for a nav list, a page list or a tree

_Duet catch-up 2.19, moved here 2026-12-03._

- **What:** `Item` is a bordered card row (media, title, description) and `Sidebar` brings a whole layout of its own; Glaze has no plain 28px row with an icon slot and a label for dense lists, and no tree. Duet's three left-panel lists each spelled their own row and drifted apart in height, gap, radius and icon box.
- **Where:** `src/renderer/ui/panel-row.tsx` (the shared row), used by `src/renderer/home/HomeSidebar.tsx`, `src/renderer/editor/pages/PagesList.tsx` and `src/renderer/ui/tree-view/tree-view.tsx`. BACKLOG U17, DECISIONS 288.
- **Why:** U17: every row of the left side panels has the same size, structure and layout.
- **Suggested fix:** a `ListRow` (row, icon slot, label, trailing actions; sizes from `--control-md` and the item radius) that `Command`, a nav list and a tree view can share.

## F6 The resizable handle has no hover or drag look

_Duet catch-up 2.20, moved here 2026-12-03._

- **What:** `ResizableHandle` changes colour only on keyboard focus (`focus-visible:bg-ring`). It has no look while the pointer is over it or while it is dragged, and no transition, though `react-resizable-panels` marks both states on the element (`data-separator="hover"` and `"active"`).
- **Where:** `HANDLE_STATES` in `src/renderer/editor/Editor.tsx`, passed through `className` to both side handles; the candidate `src/renderer/ui/glaze-candidates/row-separator.tsx` carries the same states. BACKLOG U21, DECISIONS 292.
- **Why:** U21: a handle that shows nothing on hover does not say it can be dragged.
- **Suggested fix:** `transition data-[separator=hover]:bg-ring data-[separator=active]:bg-ring` in the handle's own classes.

## F7 A toggle group item has no square icon size

_Duet catch-up 2.21, moved here 2026-12-03._

- **What:** `ToggleGroupItem` is 36 by 28 at its default size; there is no size for an item that holds one icon (32 by 28, or 28 square), as `Button` has with `icon`.
- **Where:** the rail's Design and Theme buttons, `src/renderer/editor/panels/Rail.tsx`, which narrow the item with `px-2` through `className`. BACKLOG U24, DECISIONS 270.
- **Why:** U12: the rail is 40px wide and its buttons sit 4px from each side, on the 4px grid.
- **Suggested fix:** an `icon` size on `ToggleGroupItem` (and on `Toggle`), like `Button`'s. When it exists, the `px-2` in the rail goes.

## F8 The popover takes none of the positioner's own settings

_Duet catch-up 2.22, moved here 2026-12-03._

- **What:** `PopoverContent` passes `side`, `align`, `sideOffset` and `alignOffset` to Base UI's positioner and nothing else: not `sticky`, `anchor`, `collisionPadding` or `collisionAvoidance`. Without `sticky` Base UI keeps a popup touching its trigger, so a popover cannot be held at a place of its own.
- **Where:** the fill picker, `src/renderer/ui/glaze-candidates/fill-field.tsx`. BACKLOG U25, DECISIONS 309.
- **Why:** U25: near the bottom of the window the popover is moved up to fit the tall colour picker and drops back when the short gradient editor shows, so the Solid / Gradient / Image switch leaves the pointer. Holding its top needs a popup that may sit clear of the trigger.
- **Suggested fix:** let `PopoverContent` (and the other popups built on the positioner) forward `sticky`, `anchor`, `collisionPadding` and `collisionAvoidance`.

## T1 No 22 px row height

_Duet catch-up 3.2, moved here 2026-12-03._

- **What:** control heights step by one spacing unit: 28, 24, 20 px. SPEC 10.4 also asks for 22 px dense rows.
- **Where:** not defined yet. It will be a token in `glaze-candidates/tokens.css` when the layers tree and property rows need it (Phases 3 and 5).
- **Why:** dense panel rows.
- **Suggested fix:** a `row` size family (`--row-md`, `--row-sm`) separate from control heights.

## T2 Compact switch, checkbox and slider sizes leave whole pixels

_Duet catch-up 3.4, moved here 2026-12-03._

- **What:** since 0.5.0 compact sizes switches, checkboxes and slider thumbs from `--control-unit`, one spacing step times the density: 4 px × 0.875 = 3.5 px. A small switch is then 21 × 12.25 px with a 10.5 px thumb, and a slider thumb 10.5 px. The checkbox is a whole 14 px.
- **Where:** the MCP switch (properties panel and Settings), the radius slider, the "Absolute position" and "Clip content" checkboxes. Seen in the G1 screenshot diffs: nothing clips or misaligns, the parts are drawn a little smaller and on half pixels.
- **Why:** SPEC 10.4 keeps Duet on whole pixels; a half-pixel edge is drawn soft at 1x.
- **Suggested fix:** round `--control-unit` to whole pixels (`round(…, 1px)`), or size these parts from the control heights, which are whole.

## T3 No token for the gap between list rows

_Duet catch-up 3.5, moved here 2026-12-03._

- **What:** Glaze has no token or utility for the spacing between the rows of a dense list (a tree, a page list, a nav list). Menus have none either: their items touch.
- **Where:** `src/renderer/ui/tree-view/tree-view.tsx` (`pb-0.5` on each item), `src/renderer/editor/pages/PagesList.tsx` and `src/renderer/home/HomeSidebar.tsx` (`gap-0.5`). BACKLOG U5, DECISIONS 204.
- **Why:** SPEC 10.2 rule 3: every size is a Glaze token. `0.5` is a multiple of `--space-base` (2px at base 4px), so it follows the theme, but the choice is Duet's.
- **Suggested fix:** a `--list-gap` theme input, default 0, used by `Command`, `Menu` and a list or tree component.

## T4 No duration for a continuous loop, and no calm loop animation

_Duet catch-up 3.6, moved here 2026-12-03._

- **What:** Glaze's motion durations (`--motion-fast` to `--motion-slow`, 100 to 300 ms) are for one transition. Nothing gives the period of something that keeps moving, such as a working or live indicator, and the only loop at hand is Tailwind's `animate-pulse` (2 s, opacity to 0.5), which `StatusDot` uses with a fixed duration.
- **Where:** `src/renderer/ui/glaze-candidates/tokens.css` defines `--motion-ambient` (1600 ms) and `--animate-breathe`, the `animate-breathe` utility (opacity 1 to 0.3, `--motion-ease-standard`, infinite, alternate), used by the working outline in `src/renderer/editor/canvas/WorkingMarks.tsx`. BACKLOG C11, DECISIONS 221.
- **Why:** SPEC 10.2 rule 3: every motion value is a Glaze token.
- **Suggested fix:** a `--motion-ambient` duration input (scaled to zero by `--motion-scale` like the others) and a `breathe` animation built on it, which `StatusDot`'s busy state could use too.

## T5 The default mono stack changes with the machine

_Duet catch-up 3.7, moved here 2026-12-03._

- **What:** Nova's `--typeface-mono` is `ui-monospace, SFMono-Regular, Menlo, Monaco, …`. Chromium does not resolve `ui-monospace` (alone it falls to Times), so the first name that counts is `SFMono-Regular`, which a Mac has only where Apple's SF Mono was installed by hand. The same build shows mono text in SF Mono on one Mac and in Menlo on the next, about 3 px wider per 16 characters at caption size.
- **Where:** `"typeface-mono": "Menlo, Monaco, monospace"` in `glaze.config.json`. BACKLOG Q12, DECISIONS 286.
- **Why:** four screenshot baselines failed the hour SF Mono was installed on the Mac that runs the tests.
- **Suggested fix:** a default stack that starts with a face every target system has, or a bundled mono face beside the bundled sans, and no `ui-monospace` until Chromium resolves it.

Tokens defined in `glaze-candidates/tokens.css`: `--motion-ambient` and `--animate-breathe` (3.6).

## T6 No delay before a loading mark shows, and the spinner's name is fixed

_Duet catch-up 3.8, moved here 2026-12-03._

- **What:** Glaze's motion tokens are durations; there is none for "wait this long before showing a loading mark", so a quick action does not flash one. `Spinner` also sets `aria-label="Loading"` itself, so a caller that wants a specific name has to override the attribute.
- **Where:** `PLACING_SHOW_DELAY_MS` (150) in `src/renderer/editor/store/pending-placements.ts` and `src/renderer/editor/canvas/PlacingMarks.tsx`. BACKLOG C26, DECISIONS 304.
- **Why:** C26: a spinner on the canvas while an image is being placed, only when placing takes more than a moment.
- **Suggested fix:** a `--delay-loading` token (about 150 ms), and a `label` prop on `Spinner`.

## F10 The gradient editor's stop handles reach past its edges

_Duet catch-up 2.23, filed 2026-12-04, triaged 2026-12-08._

- **What:** `GradientEditor` centres each stop handle on its stop's place on the track, so a stop at 0% or 100% puts half its handle (about 5px) outside the editor's own box, on both sides.
- **Where:** the gradient editor in the fill picker's popover, `src/renderer/ui/glaze-candidates/fill-field.tsx`, inside the properties panel. BACKLOG U22 (found in U14, DECISIONS 272).
- **Why:** U14 sets 12px section edges on the properties panel; the handles break that edge, which Duet can only fix by reaching into the editor's internals.
- **Suggested fix:** inset the track by half a handle's width (or clamp the handles), so the handles at 0% and 100% sit flush with the editor's edges.

## ListRow hovers with a translucent fill

_Duet, filed 2026-12-08 (G2, the swap to 0.6.0)._

- **What:** `ListRow` hovers with `--hover-fill`, 8% of the text colour over transparent. Duet's panel rows (Home sidebar, Pages list, Layers tree) hover with an opaque fill (`bg-sidebar-accent` / `bg-accent`), so the row reads the same over any surface and under a drop ring.
- **Where:** `src/renderer/editor/panel-row.tsx` and its users in Duet; `tests/e2e/hover-contrast.spec.ts` checks the hovered row's background is opaque. Duet's catch-up entry 2.19 (F5) and 3.5 (T3) stay open on it.
- **Why:** Duet cannot swap its own row for `ListRow` without changing how every left-panel row looks.
- **Suggested API:** a `hover="solid"` (or `variant`) on `ListRow` that hovers with an opaque accent token, or a theme input for the list row's hover fill. Also worth a look: a tree story (indent, `role="treeitem"`, a drop ring) so a tree can use `ListRow`.

## Spinner `delayed` keeps the element mounted

_Duet, filed 2026-12-08 (G2, the swap to 0.6.0)._

- **What:** `Spinner delayed` renders at once with opacity 0 and fades in after `--delay-loading`. Duet's placing mark must not be in the DOM at all for a fast action (nothing to announce, nothing to hit-test).
- **Where:** `src/renderer/editor/store/pending-placements.ts` (`PLACING_SHOW_DELAY_MS`) and `PlacingMarks.tsx`; `tests/e2e/place-image.spec.ts` "a fast drop never shows the spinner" watches the DOM. Catch-up entry 3.8 (T6) stays open on it.
- **Why:** with `delayed`, a screen reader can meet the label before the mark is shown, and a fast action still mounts and unmounts it.
- **Suggested API:** a `useDelayedVisible(active, delay = var(--delay-loading))` hook (or a `<Delayed>` wrapper) that mounts its child only after the delay, read from the same token.

## A ruler along a canvas edge

_Duet, filed 2026-12-13 (T6, rulers and guides). Glaze Inbox T14._

- **What:** a thin strip along one edge of a canvas, horizontal or vertical, with tick marks and numbers in the canvas's own units (Duet: design pixels). Numbered ticks every 1, 2, 5, 10, 20, 50 ... units, the smallest step that leaves 56 px for a number, and between them small ticks, ten to a step when 6 px apart or more, else five, else two. It holds no pan or zoom of its own: the owner gives `getView() => { offset, zoom }` (`screen = unit * zoom + offset`) and `subscribe(redraw) => unsubscribe`, and the strip draws on its own `<canvas>` (sharp at any device pixel ratio) whenever it is told and the view, the size or the pixel ratio changed. A pan or zoom of the canvas so costs no React render. The ticks and numbers take the strip's text colour (`text-muted-foreground`) and its type (`text-micro`), the fill and edge are its `bg-background` and border, and a change of mode or density reads the tokens again. `onPointerDown` hands the press to the owner (Duet starts a guide from it).
- **Where:** `src/renderer/ui/glaze-candidates/ruler.tsx`, used by `src/renderer/editor/canvas/Rulers.tsx`. Demo: `#/dev/ruler`. Tests: `tests/e2e/guides.spec.ts`, `tests/unit/candidates/ruler.test.ts`.
- **Why:** BACKLOG T6 (SPEC 7.10). Glaze has nothing that draws a scale, and a ruler drawn as DOM ticks would render on every frame of a pan.
- **Suggested API:** `components/ruler` exporting `Ruler` (`orientation`, `getView`, `subscribe`, `onPointerDown`, `className`) and the pure `rulerStep(zoom, minGap)` and `rulerTicks(view, length, minGap)`. Possible extras: a `marks` prop for a highlighted range (the selection's extent) and a unit label.

## A comment pin

_Duet, filed 2026-12-13 (T6, comments). Glaze Inbox T15._

- **What:** a 24px marker for a point on a surface, shaped as a speech bubble: fully round except the lower left corner, which is square, so that corner can sit exactly on the point (a comment's anchor). It holds one 14px icon (Duet: the author's, a person or a bot), takes a brand ring when its thread is open (`active`), and shows a small dot at the upper right when something is unread (`unread`). It draws only the face: the owner wraps it in a button, positions it and opens the popover. Fill and ink are `bg-brand` and `text-brand-ink`, the ring is `ring-background`, the shadow `shadow-raised`, the dot `bg-destructive`.
- **Where:** `src/renderer/ui/glaze-candidates/comment-pin.tsx`, used by `src/renderer/editor/canvas/CommentPins.tsx`. Demo: `#/dev/comment-pin`. Tests: `tests/e2e/comments.spec.ts`, `tests/unit/candidates/comment-pin.test.ts`.
- **Why:** BACKLOG T6 (SPEC 8.13). Glaze has `Avatar` and `Badge`, but nothing that marks a point and whose corner is the anchor.
- **Suggested API:** `components/comment-pin` exporting `CommentPin` (`children` icon, `active`, `unread`, `className`) and `COMMENT_PIN_SIZE`. Possible extras: a `count` for a pin that stands for several threads, and a `corner` prop for the square corner's place.


## SegmentedControl options take no attributes of their own

_Duet, filed 2026-12-20 (T26, the swap to 0.8.0)._

- **What:** `SegmentedControl`'s option objects are `{ value, label, icon, disabled }` only. A consumer cannot put `data-testid`, `aria-label`, an `id`, or a tooltip trigger on an option's radio. Duet's toolbar, rail and layout direction control need per-option test ids, accessible names and tooltips (the toolbar shows the tool key on hover), and the 40 px rail needs its 32 px items to keep the 4 px grid. Today Duet wraps `SegmentedControl` in `src/renderer/ui/segmented-control.tsx` and puts attributes on the rendered `[role=radio]` elements after render, and overrides item size and rail padding through arbitrary child selectors.
- **Where:** `src/renderer/ui/segmented-control.tsx`, `src/renderer/editor/panels/Toolbar.tsx`, `src/renderer/editor/panels/Rail.tsx` and `src/renderer/editor/properties/sections/LayoutSection.tsx`.
- **Why:** Duet's e2e tests and tooltips address each option, and the rail's 32 px buttons 4 px from each side of its 40 px strip are a product spec (PRD 8.3 item 1).
- **Suggested API:** spread extra props (or an `attrs` field such as `data-testid`, `aria-label`, `onPointerEnter`) onto each option's radio, and an `itemClassName` or vertical rail size so an icon rail can size its items without reaching into the track.

## GradientEditor loses pointer capture when stops are rebuilt

_Duet, filed 2026-12-20 (T26, the swap to 0.8.0)._

- **What:** `GradientEditor` gives each stop a key from a `WeakMap` keyed by the stop object (`stopId` in `components/gradient-editor.tsx`). Duet stores the gradient as CSS and re-derives `{ color, position }` objects on every render, so after the first pointer move the stop object changes, the button is keyed afresh, React replaces the element and pointer capture is lost: the dragged stop stops at the first step. Duet fixed it by keeping the editor's last stop objects in `FillSection` and reusing them by value across the round trip; any caller deriving gradient state from serialised CSS will hit the same bug.
- **Where:** `src/renderer/editor/properties/sections/FillSection.tsx` (`liveGradients`, `editorGradient`), using `src/renderer/ui/glaze-candidates/fill-field.tsx`. Test: `tests/e2e/glaze-controls.spec.ts` "stops are dragged, added by a click on the track, and removed with Delete".
- **Why:** Duet's design is CSS as the source of truth, so the editor value is always serialised and read back; a drag must keep its pointer capture through that round trip.
- **Suggested API:** let a stop carry an optional stable `id` that the caller keeps across updates, or keep the DOM node keyed by position while dragging, as menus keep their highlight row.

## FontFamilyPicker opens with no highlight after its value changed

_Duet, filed 2026-12-20 (T29, the swap to 0.8.0). Glaze Inbox T102._

- **What:** `FontFamilyPicker` gives `Combobox` no `inputValue` or `defaultInputValue`, so Base UI takes the mounted `value` as its first search text. The text is cleared only once the list has opened and closed. If `value` changes before that, the closed list is filtered by the old family, the new one is not found, `selectedIndex` is null, and the first opening highlights nothing.
- **Where:** `src/renderer/editor/properties/sections/TextSection.tsx` mounts the picker again with a new `key` until it has opened once. Test: `tests/e2e/font-picker.spec.ts` "the current family is highlighted after it changed from outside".
- **Why:** the family of a selected text changes from outside through undo and through agents.
- **Suggested API:** none; pass `defaultInputValue=""` to the combobox.

## FontFamilyPicker shrinks near the bottom of the window

_Duet, filed 2026-12-20 (T29, the swap to 0.8.0). Glaze Inbox T103._

- **What:** the list's height follows `--available-height`, so it never overflows and the positioner never flips it. Near the bottom of the window it opens below the trigger as a sliver. Duet's old candidate chose the top side when there was under 320 px below and more above.
- **Where:** the Text section of Duet's properties panel, when it is scrolled low.
- **Why:** a list of 2,000 families needs its full height to be useful.
- **Suggested API:** none; pick the side on opening from the room on each side, or give the list a minimum height before it flips.

## A theme token for the icon line width

_Duet, filed 2026-12-20 (T19, one icon line in the chrome). Glaze Inbox T104._

- **What:** Glaze's icons are Lucide's, stroke 2 on a 24 box, so the drawn line follows the icon size: 1.33 px at 16 px, 1.17 at 14, 1.0 at 12 (the chevrons). Nothing in the theme sets it.
- **Where:** Duet defines `--icon-stroke: 1.25px` in `src/renderer/ui/glaze-candidates/tokens.css` and uses it in `src/renderer/app/styles.css`: `.lucide { stroke-width: var(--icon-stroke) } .lucide * { vector-effect: non-scaling-stroke }`. Test: `tests/e2e/icon-stroke.spec.ts`.
- **Why:** 12, 14 and 16 px icons sit side by side in Duet's panels, and their lines looked uneven.
- **Suggested API:** a theme input `icon.stroke` written as `--icon-stroke`, and the two rules above in `base.css`.

## AlignmentGrid shows every flex alignment

_Duet, filed 2026-12-20 (T23, every flex alignment option). Glaze Inbox T105._

- **What:** `AlignmentGrid` takes `start`, `center` and `end` on each axis. A frame with `space-between`, `space-around`, `space-evenly`, `stretch` or `baseline` can only be passed as `null`, and the grid is then empty.
- **Where:** Duet's own version is `src/renderer/ui/glaze-candidates/alignment-pad.tsx`, used in the Layout section (`sections/FlexAlignment.tsx`), with a demo page at `#/dev/alignment-pad`. Test: `tests/e2e/flex-alignment.spec.ts`.
- **Why:** the grid sits beside two menus that offer all of these, and both must show the same alignment.
- **Suggested API:** `value` as `{ main, cross }`, where `main` is `start | center | end | between | around | evenly` and `cross` is `start | center | end | stretch | baseline`. A click still gives one of the nine points. Spread options draw three bars over the whole direction, Stretch draws bars as long as the cross side, Baseline aligns the bars' ends in the first row, and a column turns it all by 90 degrees.

## Checkerboard tokens for a transparent surface

_Duet, filed 2026-12-20 (T16, a default background for every page). Glaze Inbox T106._

- **What:** no token or utility draws a checkerboard, the usual sign for "transparent".
- **Where:** Duet defines `--checker-a` (`--sunken`), `--checker-b` (`--sunken` mixed 8% with `--foreground`) and `--checker-size` (8px) in `src/renderer/ui/glaze-candidates/tokens.css`, and paints them as two `linear-gradient`s on the canvas element in `src/renderer/editor/canvas/Canvas.tsx`. Test: `tests/e2e/canvas-background.spec.ts`.
- **Why:** when a user clears the canvas background in Settings, the canvas must read as transparent in light and dark, as colour swatches with alpha do.
- **Suggested API:** the three tokens in each mode, and a `bg-checker` utility. The squares stay in screen pixels (no scaling with the content).

## An end slot in ColorField

_Duet, filed 2026-12-20 (T16, a default background for every page). Glaze Inbox T107._

- **What:** `ColorField` has no place for a word after the value.
- **Where:** the Page section of Duet's Inspector (`src/renderer/editor/properties/sections/PageSection.tsx`) shows a page's inherited colour with "Default"; it sits as a caption under the field for now.
- **Why:** a value that comes from elsewhere should say so where the value is, as "Default" or "Mixed" would.
- **Suggested API:** `endAdornment?: ReactNode`, drawn muted at the field's end, before any clear button.

## Read a theme token's colour in script

_Duet, filed 2026-12-20 (T16, a default background for every page). Glaze Inbox T108._

- **What:** there is no way to get a token's real colour for a mode from script.
- **Where:** `src/renderer/app/theme-colors.ts` in Duet puts a hidden `div.light.bg-sunken` (and `.dark`) in the page, reads its computed colour and turns it into a hex through a 2D canvas.
- **Why:** Settings and the Inspector show the theme's canvas colour as a real value in a colour field, in both modes, without copying a hex.
- **Suggested API:** `resolveToken(name, mode): string` in `@amit-kap/glaze/theme`, returning `#rrggbb` or `#rrggbbaa`.

## A shortcut recorder

_Duet, filed 2026-12-20 (T17, editable shortcuts). Glaze Inbox T109._

- **What:** a control that shows a shortcut as Kbd chips and, when pressed, records the next key press as the new shortcut.
- **Where:** Duet's own is `src/renderer/ui/glaze-candidates/shortcut-recorder.tsx` (demo page `#/dev/shortcut-recorder`), used in the Shortcuts group of Settings (`src/renderer/home/ShortcutsSettings.tsx`). Tests: `tests/unit/renderer/shortcut-recorder.test.ts`, `tests/e2e/shortcuts.spec.ts`.
- **Why:** Settings lets the user change any shortcut; the press must be taken before the app or the page acts on it.
- **Suggested API:** `keys: string[]`, `recording`, `onRecordingChange(recording)`, `onStroke(stroke)` with `code` and modifiers, `onClear()`, `onModifierOnly()`. While recording it listens in the capture phase and stops the key there; Esc leaves, Backspace alone clears.
