# Requests from Baton

Full detail of Glaze backlog items that came from Baton (`~/Personal/Projects/baton`). The backlog line holds the summary; this file holds what, where in Baton, why, and the suggested API or fix. Search it by ID; don't read it whole.

"Where" paths are in the Baton repo. Baton's local copies are swapped for the Glaze version when a release has it.

## N5 No "working now" indicators beyond Spinner and StatusDot

*Triaged 2026-12-08.*

- **What:** Glaze has `Spinner` and `StatusDot` only. Baton needed more ways to show that something is working right now.
- **Where:** Baton built a dot-matrix glyph, shimmer text, an orbiting ring and a striped progress segment locally: the `live-*` utilities and `LiveGlyph`.
- **Suggested fix:** take Baton's set as the starting point; the motion goes on Glaze motion tokens.

## N6 No small meter with a threshold mark

*Triaged 2026-12-08. Replaces the ring meter request: Baton no longer has a `Donut`.*

- **What:** a small meter for a percentage, with a mark at a threshold.
- **Where:** Baton restyles `Progress` by class (neutral fill, 4 px track) and overlays a tick at the hold level.
- **Suggested fix:** a meter component (or a `Progress` size and a `threshold` prop) with a thin track, a neutral fill and a tick.

## F11 Badge has no quiet small variant

*Triaged 2026-12-08.*

- **What:** card metadata (type labels, status) needs a quiet, small badge. Even `outline` and `secondary` are h-5 pills with an off-grid `py-0.5`.
- **Suggested fix:** a small, quiet `Badge` variant on the grid.

## F12 resizable doesn't export useGroupRef

*Triaged 2026-12-08.*

- **What:** `resizable` re-exports `usePanelRef` but not `useGroupRef` or the group handle type.
- **Why:** calling `setLayout` (equal widths) needs the type pulled out of the group's props.
- **Suggested fix:** re-export `useGroupRef` and the group handle type.

## F13 The toast viewport can't be lifted above a bottom bar

*Triaged 2026-12-08.*

- **What:** no prop lifts the toast viewport above a bottom status bar.
- **Where:** Baton overrides `--safe-bottom` on `[data-slot="toast-viewport"]`.
- **Suggested fix:** an offset prop on the toaster or viewport.

## F14 Ghost button hover is almost invisible

*Triaged 2026-12-08.*

- **What:** in dark, `hover:bg-accent/50` is a lightness step of 0.03 on `sidebar` and `card` (0.205 to 0.237) and 0.06 on `background`. In light, `accent` 0.97 on `sidebar` 0.985 is 0.015.
- **Suggested fix:** a hover that reads on every surface.

## F15 No quiet variant for NativeSelect, Select and Input

*Triaged 2026-12-08.*

- **What:** a value shown beside its label needs a field with no border or fill until hovered.
- **Where:** Baton restyles `NativeSelect` and `Input` by class in its item dialog.
- **Suggested fix:** a `quiet` variant on `NativeSelect`, `Select` and `Input`.

## T7 No warning, success or status colour tokens

*Triaged 2026-12-08. Two Inbox notes merged: warning/success tokens, and status hues.*

- **What:** no warning or success colour tokens, no status hue tokens for board states (inbox, open, in progress, done, needs input) with light and dark values, and no tinted-surface utility.
- **Where:** Baton borrows `severity-medium` for "in progress" amber, and defines `--status-*`, `[data-status]` and `status-surface` in its own `src/styles.css`.
- **Suggested fix:** semantic warning and success tokens, status hue tokens in the catalog, and a tinted-surface utility. Mix tints in oklab: oklch mixing with the background turned every hue pink.

## Light success and warning are too pale for text on their pill

*Filed 2026-12-08.*

- **What:** in light Nova, `--success` (oklch 0.527 0.154 150) and `--warning` (oklch 0.554 0.135 66) measure about 4.3:1 as text on a 15% tint of themselves over white, under 4.5:1. They pass on plain white (about 4.9:1).
- **Where:** Baton's board uses them for Done and Needs input, as text on `status-surface` columns and on `status` Badges. `src/styles.css` overrides light `--status-done` to oklch(0.48 0.12 156) and `--status-attention` to oklch(0.5 0.12 62).
- **Suggested fix:** darker light values for `--success` and `--warning`, or for `--status-done` and `--status-attention` only, so status text passes 4.5:1 on its own tint.
