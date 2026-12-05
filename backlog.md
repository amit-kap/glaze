# Glaze: backlog

What is left to do. Finished items go to `changelog.md`. The rules are in `AGENTS.md`.

Items from a project that uses Glaze are tagged *from <Project>*; their full detail (what, where, why, suggested API) is in `docs/requests/<project>.md` under the same ID.

## Inbox

Raw notes, one line each. A note from another project starts with `(from <Project>)`.

- (from Duet) GradientEditor's stop handles overhang the track ends by about 5px on each side, so they reach past a panel's padding; keep them inside the editor's box. Detail: `docs/requests/duet.md` (Duet catch-up 2.23, Duet U22).
- (from Baton) Badge has no quiet small variant for card metadata (type labels, status); even outline/secondary are h-5 pills with an off-grid py-0.5.
- (from Baton) No warning/success colour tokens; Baton borrows severity-medium for "in progress" amber.

## Open items

### New components

- [ ] **N1** `feat` Grouped font family picker
  Grouped font family picker: titled groups, a virtualized list, the current family centred on opening. *From Duet* (catch-up 1.9 · Duet T1) · detail: `docs/requests/duet.md` N1
- [ ] **N2** `feat` Searchable icon picker grid
  Icon picker: a searchable, virtualized grid of icons with arrow-key movement in two directions. *From Duet* (catch-up 1.10 · Duet A1) · detail: `docs/requests/duet.md` N2
- [ ] **N3** `feat` Draggable row separator
  Row separator: a draggable horizontal line that sets the height of the area above it, without a panel group. *From Duet* (catch-up 1.11 · Duet U13) · detail: `docs/requests/duet.md` N3
- [ ] **N4** `feat` Fill field for solid, gradient, image
  Fill field: one fill (solid, gradient or image) in a property row, with the kind chosen inside the popover. *From Duet* (catch-up 1.12 · Duet U16) · detail: `docs/requests/duet.md` N4

### Fixes and gaps in existing components

- [ ] **F1** `bug` Custom copy for CodeBlock
  `CodeBlock` copies only through `navigator.clipboard`; give it a `copy` prop or an error callback. *From Duet* (catch-up 2.15) · detail: `docs/requests/duet.md` F1
- [ ] **F2** `bug` Keep filtered list scrolled to highlight
  The highlight layer keeps a filtered list scrollable to where the last highlighted row was. *From Duet* (catch-up 2.16) · detail: `docs/requests/duet.md` F2
- [ ] **F3** `feat` Panel-wide control density and spacing
  A size or density scope for all controls in a panel, and token-based spacing for `PanelSection` and `PropertyRow`. *From Duet* (catch-up 2.17 · Duet U14) · detail: `docs/requests/duet.md` F3
- [ ] **F4** `feat` Resizable AlignmentGrid and full-width ToggleGroup
  `AlignmentGrid` has one size, and `ToggleGroup` has no full-width mode. *From Duet* (catch-up 2.18 · Duet U15) · detail: `docs/requests/duet.md` F4
- [ ] **F5** `feat` Dense 28px list row
  A dense 28px list row (icon, label, actions) for nav lists, page lists and trees. *From Duet* (catch-up 2.19 · Duet U17) · detail: `docs/requests/duet.md` F5
- [ ] **F6** `ux` Hover and drag look for ResizableHandle
  `ResizableHandle` has no hover or drag look. *From Duet* (catch-up 2.20 · Duet U21) · detail: `docs/requests/duet.md` F6
- [ ] **F7** `feat` Icon size for ToggleGroupItem and Toggle
  An `icon` size for `ToggleGroupItem` and `Toggle`, like `Button`'s. *From Duet* (catch-up 2.21 · Duet U24) · detail: `docs/requests/duet.md` F7
- [ ] **F8** `feat` Forward positioner options in PopoverContent
  `PopoverContent` should forward the positioner's `sticky`, `anchor`, `collisionPadding` and `collisionAvoidance`. *From Duet* (catch-up 2.22 · Duet U25) · detail: `docs/requests/duet.md` F8
- [ ] **F9** `bug` Paused and waiting states for StatusDot
  StatusDot has no paused/waiting state, so paused, holding and waiting all show as active. *From Baton*

### Tokens and theme settings

- [ ] **T1** `feat` 22px row height tokens
  A 22px row height (`--row-md`, `--row-sm`) separate from control heights. Not needed by Duet yet. *From Duet* (catch-up 3.2) · detail: `docs/requests/duet.md` T1
- [ ] **T2** `bug` Round control unit in compact density
  Compact density draws switches, checkboxes and slider thumbs on half pixels; round `--control-unit`. *From Duet* (catch-up 3.4) · detail: `docs/requests/duet.md` T2
- [ ] **T3** `feat` Add list gap theme token
  A `--list-gap` theme input for the gap between rows of dense lists. *From Duet* (catch-up 3.5 · Duet U5) · detail: `docs/requests/duet.md` T3
- [ ] **T4** `feat` Ambient motion duration and breathe animation
  A `--motion-ambient` duration and a calm `breathe` loop animation. *From Duet* (catch-up 3.6 · Duet C11) · detail: `docs/requests/duet.md` T4
- [ ] **T5** `bug` Make default mono stack consistent
  The default mono stack resolves to different faces on different Macs. *From Duet* (catch-up 3.7 · Duet Q12) · detail: `docs/requests/duet.md` T5
- [ ] **T6** `feat` Loading delay token and Spinner label
  A `--delay-loading` token, and a `label` prop on `Spinner`. *From Duet* (catch-up 3.8 · Duet C26) · detail: `docs/requests/duet.md` T6

## Parked

## Milestones

