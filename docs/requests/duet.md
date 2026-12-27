# Requests from Duet

Full detail of Glaze backlog items that came from Duet (`~/Personal/Projects/duet`). The backlog line holds the summary; this file holds what, where in Duet, why, and the suggested API or fix. Search it by ID; don't read it whole.

"Where" paths are in the Duet repo. Duet's own copies (candidates in `src/renderer/ui/glaze-candidates/`, tokens in `glaze-candidates/tokens.css`) are swapped for the Glaze version when a release has it.

## A muted look for inherited values

_Duet, filed 2026-12-24 (T58, inherited text values). Glaze Inbox T140._

- **What:** a state of a value field that says "this value is not set here": the value in `muted-foreground`, everything else as usual. It is not disabled and not a placeholder.
- **Where:** `src/renderer/editor/properties/InheritedField.tsx` (the `MUTED` classes), used by every field of `sections/TextSection.tsx`. Parts reached today: `color-field-input`, `font-family-picker`, `font-weight-picker`, `number-field-input`, `select-value`.
- **Why:** the inspector shows the drawn value of every text property, and the colour tells an inherited one from the layer's own. Selectors on `data-slot` break when Glaze changes a part.
- **Suggested API:** `inherited?: boolean` on `NumberField`, `ColorField`, `FontFamilyPicker`, `FontWeightPicker` and `SelectTrigger`, set on the root as `data-inherited`.

## An action shown on hover in a value field

_Duet, filed 2026-12-24 (T58, inherited text values). Glaze Inbox T141._

- **What:** a slot at the end of a value field for one small icon button that appears on hover and when the field has keyboard focus.
- **Where:** `src/renderer/editor/properties/InheritedField.tsx` lays an absolutely placed reset button over the field, with an offset per field to miss the chevron or the unit.
- **Why:** a value that overrides an inherited one can be reset in place. `endAdornment` is for text that always shows, and only `ColorField` has it.
- **Suggested API:** `hoverAction?: ReactNode` on the same fields, before the unit or chevron.

## A start for steps in an empty number field

_Duet, filed 2026-12-24 (T65, blank inspector fields). Glaze Inbox T142._

- **What:** `NumberField` with `value={null}` steps from 0 on an arrow key and on a scrub, because the primitive counts an empty field as 0. `onValueChange` then gives only the result, not that it was a step or by how much.
- **Where:** `src/renderer/editor/properties/StepNumberField.tsx`, for every number field of the Inspector: each is empty when the layers differ. It catches the arrow keys before the field does, and reads each move of a scrub from the window to know its distance.
- **Why:** the layer has a size on the canvas, and a step should start from it. With several layers selected, each one steps from its own size, so one number is not enough there.
- **Suggested API:** `stepFrom?: number`, what an empty field counts from; and `delta?: number` in the details of `onValueChange` for a step and a scrub, so a caller can add it to several values.

## A long word runs out of a toast

_Duet, filed 2026-12-25 (T82, unreadable settings). Glaze Inbox T143._

- **What:** `ToastTitle` and `ToastDescription` set no `overflow-wrap`, so a word wider than the toast runs under the close button and past its edge.
- **Where:** `src/renderer/app/app-store.ts` and other toasts that name a file path. Duet adds no workaround: most paths on a Mac have spaces to break at.
- **Why:** an error toast often names a file, and the path is what the user needs to read.
- **Suggested API:** none; `overflow-wrap: anywhere` on both parts.

## A segmented control without a track

_Duet, filed 2026-12-26 (T102, the toolbar's inner box). Glaze Inbox T144._

- **What:** one choice of several as a row of ghost icon buttons, 4 px apart, the chosen one on `bg-muted`, with no track and no moving pill. It behaves as `SegmentedControl` does: a radio group with one tab stop, whose arrow keys move and choose.
- **Where:** Duet's canvas toolbar, from the candidate `src/renderer/ui/glaze-candidates/plain-segmented-control.tsx` (demo page `#/dev/plain-segmented-control`).
- **Why:** the toolbar is a floating box of its own, and the track drew a second one inside it.
- **Suggested API:** `<SegmentedControl variant="ghost" iconOnly …>`, with the rest as it is.

## A number typed again in a number field

_Duet, filed 2026-12-26 (T91, the size of Fill and Fit layers). Glaze Inbox T145._

- **What:** `NumberField` calls `onValueChange` for a typed number only when it differs from `value`.
- **Where:** `src/renderer/editor/properties/StepNumberField.tsx` (`measured`). It notes that the user typed, and writes the number itself when the field is left.
- **Why:** W and H of a Fill or Fit layer show the size it is drawn at. Typing that same number is how a user fixes the layer at it.
- **Suggested API:** `measured?: boolean`, for a value that is shown but not set: a typed number is always reported, and a step starts from it. Or `onValueCommitted` with `{ reason: 'type' }`, also for an unchanged number.

## Colors for marks drawn over a design

_Duet, filed 2026-12-26 (T105, flex and grid drawn on frames). Glaze Inbox T146._

- **What:** colors for marks that lie over the user's own content, not over a Glaze surface. They keep the same value in light and dark, and are of middle lightness, so they show on a white frame and on a black one.
- **Where:** `src/renderer/ui/glaze-candidates/tokens.css` defines `--layout-padding` (`oklch(0.68 0.17 155)`) and `--layout-gap` (`oklch(0.65 0.26 340)`). `src/renderer/editor/canvas/overlay/LayoutOverlay.tsx` reads them and draws hatched areas.
- **Why:** the theme's own colors change with light and dark to suit the chrome. Under these marks is a design, which does not change with the theme.
- **Suggested API:** a small set such as `--overlay-mark-1` and `--overlay-mark-2`, defined once for both themes, far enough apart to tell from each other and from `--primary`.

## Color names in the color fields

_Duet, filed 2026-12-26 (T128, color names in the color fields). Glaze Inbox T147._

- **What:** `parseColor` returns null for the CSS color names (`red`, `RED`, `rebeccapurple`), for `transparent`, and for `hwb()`, `lab()`, `lch()` and `color-mix()`.
- **Where:** every color field of the Inspector. Duet turns a value into hex or `rgba()` with `canonicalColor` (`src/core/css/color.ts`) before it gives it to `ColorField`, to `GradientEditor` or to the candidate `src/renderer/ui/glaze-candidates/fill-field.tsx`.
- **Why:** designs from agents and imported HTML write colors by name, and the field showed an empty swatch for them.
- **Suggested API:** none; `parseColor` reads the CSS color names and `transparent` in any case, and the other notations if they are cheap to add.

## Color pickers without an opacity

_Duet, filed 2026-12-27 (noticed in T146). Glaze Inbox T149._

- **What:** no prop of `ColorPicker` or `ColorField` hides the opacity slider and the opacity field.
- **Where:** the page's Background in the Inspector (`src/renderer/editor/properties/sections/PageSection.tsx`).
- **Why:** a page is always opaque, so Duet sets the opacity back to 100% and the slider seems broken.
- **Suggested API:** `hideOpacity` on both, next to `hideEyedropper`; the value they give is then always opaque. Until then Duet keeps `src/renderer/ui/glaze-candidates/opaque-color-field.tsx`, which hides the two controls in the popup of `ColorField` with CSS.

## A color picker that keeps its width

_Duet, filed 2026-12-27 (noticed in T155). Glaze Inbox T150._

- **What:** the popup of `ColorField` is `w-auto`, so its picker is as wide as its widest row: 271 px in Hex and 605 px in RGB, HSL and OKLCH, where the number fields take the default width of an input.
- **Where:** every `ColorField` of the Inspector, for example the color of a border.
- **Why:** choosing RGB makes the picker jump and cover the canvas.
- **Suggested API:** none; a fixed width of the popup, as wide as the picker is in Hex.

## Segments that an arrow key does not choose

_Duet, filed 2026-12-27 (T162, the arrow keys in a fill's picker). Glaze Inbox T151._

- **What:** in `SegmentedControl`, an arrow key moves the focus and chooses the option in one go, for every option.
- **Where:** the choice of Solid, Gradient or Image in the candidate `src/renderer/ui/glaze-candidates/fill-field.tsx`.
- **Why:** Image opens the file dialog. With the arrow keys the dialog opened on the way past it.
- **Suggested API:** `activation: 'manual'` on an option: the arrow keys only move the focus onto it, and Space, Enter or a click chooses it. Until then Duet handles the arrow keys itself in the fill field.
