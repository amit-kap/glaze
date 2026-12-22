# Requests from Duet

Full detail of Glaze backlog items that came from Duet (`~/Personal/Projects/duet`). The backlog line holds the summary; this file holds what, where in Duet, why, and the suggested API or fix. Search it by ID; don't read it whole.

"Where" paths are in the Duet repo. Duet's own copies (candidates in `src/renderer/ui/glaze-candidates/`, tokens in `glaze-candidates/tokens.css`) are swapped for the Glaze version when a release has it.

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
