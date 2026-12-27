# Requests from Duet

Full detail of Glaze backlog items that came from Duet (`~/Personal/Projects/duet`). The backlog line holds the summary; this file holds what, where in Duet, why, and the suggested API or fix. Search it by ID; don't read it whole.

"Where" paths are in the Duet repo. Duet's own copies (candidates in `src/renderer/ui/glaze-candidates/`, tokens in `glaze-candidates/tokens.css`) are swapped for the Glaze version when a release has it.

## Color pickers without an opacity

_Duet, filed 2026-12-27 (noticed in T146). Glaze Inbox T149._

- **What:** no prop of `ColorPicker` or `ColorField` hides the opacity slider and the opacity field.
- **Where:** the page's Background in the Inspector (`src/renderer/editor/properties/sections/PageSection.tsx`).
- **Why:** a page is always opaque, so Duet sets the opacity back to 100% and the slider seems broken.
- **Suggested API:** `hideOpacity` on both, next to `hideEyedropper`; the value they give is then always opaque. Until then Duet keeps `src/renderer/ui/glaze-candidates/opaque-color-field.tsx`, which hides the two controls in the popup of `ColorField` with CSS.
