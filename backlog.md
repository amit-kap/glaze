# Glaze: backlog

What is left to do. The format and the rules are in `~/Personal/Projects/_process/develop.md`; what is specific to Glaze is in `AGENTS.md`.

Items from a project that uses Glaze are tagged *from <Project>*; their full detail (what, where, why, suggested API) is in `docs/requests/<project>.md` under the same ID.

## Inbox

Raw notes, one line each. A note from another project starts with `(from <Project>)`.

- Agent and search readiness for glaze.amitkap.com (from the 2026-12-08 domain review): the home page and Showcase are client-rendered, so AI crawlers and agents see about 7 words. Pre-render them to static HTML that hydrates, and generate an `llms-full.txt` at build time from the catalog and stories (one section per component: props and a short example), linked from `llms.txt`. Later: a shadcn-style registry or MCP endpoint so agents can install components. Needs a `decisions.md` entry.
- (from Duet) GradientEditor's stop handles overhang the track ends by about 5px on each side, so they reach past a panel's padding; keep them inside the editor's box. Detail: `docs/requests/duet.md` (Duet catch-up 2.23, Duet U22).
- (from Baton) Badge has no quiet small variant for card metadata (type labels, status); even outline/secondary are h-5 pills with an off-grid py-0.5.
- (from Baton) No warning/success colour tokens; Baton borrows severity-medium for "in progress" amber.
- (from Baton) No status hue tokens for board states (inbox, open, in progress, done, needs input) with light and dark values, and no tinted-surface utility; Baton defines `--status-*`, `[data-status]` and `status-surface` in its own `src/styles.css`. Mix tints in oklab: oklch mixing with the background turned every hue pink.
- (from Baton) No "working now" indicators beyond Spinner and StatusDot; Baton built a dot-matrix glyph, shimmer text, an orbiting ring and a striped progress segment locally (`live-*` utilities, `LiveGlyph`).
- (from Baton) No small meter with a threshold mark for a percentage; Baton restyles `Progress` by class (neutral fill, 4 px track) and overlays a tick at the hold level. Replaces the ring meter request: Baton no longer has a `Donut`.
- (from Baton) `resizable` re-exports `usePanelRef` but not `useGroupRef` or the group handle type, so calling `setLayout` (equal widths) needs the type pulled out of the group's props.
- (from Baton) The toast viewport cannot be lifted above a bottom status bar by a prop; Baton overrides `--safe-bottom` on `[data-slot="toast-viewport"]`.
- (from Baton) Ghost button hover is almost invisible: in dark, `hover:bg-accent/50` is a lightness step of 0.03 on `sidebar` and `card` (0.205 to 0.237) and 0.06 on `background`; in light, `accent` 0.97 on `sidebar` 0.985 is 0.015. Needs a hover that reads on every surface.
- (from Baton) `NativeSelect`, `Select` and `Input` have no quiet variant (no border or fill until hovered) for a value shown beside its label; Baton restyles `NativeSelect` and `Input` by class in its item dialog.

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

## In progress

## Needs input

## Parked

## Milestones

