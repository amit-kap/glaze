# Glaze: backlog

What is left to do. The format and the rules are in `~/Personal/Projects/_process/develop.md`; what is specific to Glaze is in `AGENTS.md`.

Items from a project that uses Glaze are tagged *from <Project>*; their full detail (what, where, why, suggested API) is in `docs/requests/<project>.md` under the same ID.

## Inbox

Raw notes, one line each. A note from another project starts with `(from <Project>)`.

- (from Duet) `ListRow`'s hover is translucent (`--hover-fill`), but Duet's panel rows need an opaque hover; blocks Duet's swap to `ListRow` (F5). Detail in `docs/requests/duet.md`.
- (from Duet) `Spinner delayed` keeps the element mounted at opacity 0; Duet needs the mark absent from the DOM until the delay passes (T6). Detail in `docs/requests/duet.md`.
- (from Baton) In light Nova, `--success` and `--warning` (so `status-done` and `status-attention`) fall under 4.5:1 as text on their own tinted pill; Baton overrides them with darker values. Detail in `docs/requests/baton.md`.
- `cn` in `lib/utils.ts` knows the text sizes caption, body, title, heading and display but not `micro`, so `text-micro` is dropped when merged with a `text-<colour>` class (the key hint in `questionnaire.tsx` is affected). Found during F11.

## Open items

## In progress

## Needs input

## Parked

New components, held until Amit has inspected them.

- [ ] **N1** `feat` Grouped font family picker
  Grouped font family picker: titled groups, a virtualized list, the current family centred on opening. *From Duet* (catch-up 1.9 · Duet T1) · detail: `docs/requests/duet.md` N1
- [ ] **N2** `feat` Searchable icon picker grid
  Icon picker: a searchable, virtualized grid of icons with arrow-key movement in two directions. *From Duet* (catch-up 1.10 · Duet A1) · detail: `docs/requests/duet.md` N2
- [ ] **N3** `feat` Draggable row separator
  Row separator: a draggable horizontal line that sets the height of the area above it, without a panel group. *From Duet* (catch-up 1.11 · Duet U13) · detail: `docs/requests/duet.md` N3
- [ ] **N4** `feat` Fill field for solid, gradient, image
  Fill field: one fill (solid, gradient or image) in a property row, with the kind chosen inside the popover. *From Duet* (catch-up 1.12 · Duet U16) · detail: `docs/requests/duet.md` N4
- [ ] **N5** `feat` "Working now" live indicators
  Live indicators beyond Spinner and StatusDot: a dot-matrix glyph, shimmer text, an orbiting ring and a striped progress segment. *From Baton* · detail: `docs/requests/baton.md` N5
- [ ] **N6** `feat` Small meter with threshold mark
  A small percentage meter (thin track, neutral fill) with a tick at a threshold. Replaces Baton's ring meter request. *From Baton* · detail: `docs/requests/baton.md` N6

## Milestones

