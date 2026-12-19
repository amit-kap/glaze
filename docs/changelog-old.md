# Glaze: changelog

Finished work, newest first, one line per item. Agents add to it and search it; they never read it whole.

New lines go under **Unreleased**. At a release, that heading becomes the version and date. A line for an item that came from another project names it (_from Duet_), so that project knows what to swap.

## Unreleased

## 0.6.0 (2026-12-08)

- Studio's deploy build hides components the published package does not have yet: the Components screen shares the showcase tiles, so a new tile (List Row) broke the build against 0.5.0. Each such component resolves to an empty stand-in and its tile is left out.
- **F3** `feat` Panel-wide control density and spacing: `data-control-size="md"` or `"lg"` on a container sizes every small control inside it up a step, and `PanelSection`, `PropertyRow` and `GradientEditor` take their padding and gaps from `--panel-padding` and `--property-row-gap`. _From Duet_
- **T7** `feat` Status and feedback colour tokens: `--success` and `--warning`, work-state hues (`--status-neutral`, `-info`, `-progress`, `-done`, `-attention`, `-error`) picked by `data-status` into `--status`, a `status-surface` utility mixed in oklab, and `success`, `warning` and `status` Badge variants. _From Baton_
- **T1** `feat` 22px row height tokens: new derived `--row-md` (5.5 spacing units: 22px at 4px) and `--row-sm` (5 units: 20px), scaled by density in whole pixels (19 and 18px compact), with `h-row-md` and `h-row-sm` utilities; `ListRow` is unchanged. _From Duet_
- **T5** `bug` Make default mono stack consistent: Nova's `--typeface-mono` is now `Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace` (macOS, Windows, Linux), with no `ui-monospace` or `SFMono-Regular`, so mono text is the same face and width on every machine of a system. _From Duet_
- **T6** `feat` Loading delay token and Spinner label: new `--delay-loading` theme input (150ms) and a `loading-delay` utility that holds a loading mark back for it then fades it in; `Spinner` gets a `label` prop (default "Loading") and an opt-in `delayed` prop, and behaves as before without them. _From Duet_
- **T4** `feat` Ambient motion duration and breathe animation: new `--motion-ambient` theme input (1600ms), derived `--duration-ambient` (scaled to zero by `--motion-scale`) and an `animate-breathe` utility (opacity 1 to 0.3, standard easing, infinite, alternate); `StatusDot` busy now uses it instead of `animate-pulse`. _From Duet_
- **T3** `feat` Add list gap theme token: new optional `--list-gap` input (default 0, so rows touch) and a `list-stack` utility that spaces stacked rows by it; Command lists and groups, dropdown and context menus (and menubar) and their groups use it, and `ListRow` lists can. (`styles/base.css`) _From Duet_
- **F5** `feat` Dense 28px list row: new `ListRow` with `ListRowIcon`, `ListRowLabel` and `ListRowActions` is a plain one-control-height row (28px in compact density) for nav lists, page lists and trees; it can be a div, button or link, can be `selected`, and its actions can `reveal` on hover. (`components/list-row`) _From Duet_
- **F15** `feat` Quiet variant for Select and Input: `Input`, `NativeSelect` and `SelectTrigger` take `variant="quiet"`: no border or fill until hovered (the ghost `--hover-fill`), the ring border on focus. _From Baton_
- **F11** `feat` Quiet small Badge variant: `Badge` gets `variant="quiet"` (no fill or border) and `size="sm"` (16px tall); every size is now a fixed height on the 4px grid, without the off-grid `py-0.5`. _From Baton_
- **F14** `ux` Ghost button hover visible everywhere: the ghost button hover and expanded fill is the new derived `--hover-fill` token (8% of the text colour over transparent), so it reads on background, card, sidebar, popover and muted in light and dark. _From Baton_
- **F10** `bug` Keep GradientEditor stop handles inside: the track is inset by half a handle on each side, so stops at 0% and 100% no longer reach past the editor's box. _From Duet_
- **F9** `bug` Paused and waiting states for StatusDot: `StatusDot` has `paused` (half filled) and `waiting` (hollow) states that never pulse and differ from `active` by shape, not only hue. _From Baton_
- **F6** `ux` Hover and drag look for ResizableHandle: `ResizableHandle` turns to the ring colour while the pointer is over it or it is dragged, and eases between states. _From Duet_
- **S1** `feat` Agent and search readiness: the home page and the Showcase overview are pre-rendered to HTML at build time (the home page hydrates it), and the site serves `llms-full.txt`, every component's import, variants, parts and a short example, linked from `llms.txt`. (`scripts/prerender.mjs`, `scripts/glaze-llms.mjs --full`, decisions 1–3)
- Home page e2e tests follow the v2 page: the hero, install command and hero links carry test ids again, the flavour test checks the whole page re-themes, and the component link test uses a component v2 lists.
- **T2** `bug` Round control unit in compact density: The switch, checkbox, radio and slider thumb sizes are rounded to whole pixels, so compact density no longer draws half-pixel edges. _From Duet_
- **F4** `feat` Resizable AlignmentGrid and full-width ToggleGroup: `AlignmentGrid` takes `fill` and `ToggleGroup` takes `fullWidth`, so each can fill its container with equal cells or items. _From Duet_
- **F7** `feat` Icon size for ToggleGroupItem and Toggle: `Toggle` and `ToggleGroupItem` get square `icon`, `icon-sm` and `icon-lg` sizes, like `Button`'s. _From Duet_
- **F13** `feat` Bottom offset prop for toast viewport: `Toaster` and `ToastViewport` take a `bottomOffset` (pixels or a CSS length) that lifts the toasts above a bottom bar. _From Baton_
- **F12** `bug` Export useGroupRef from resizable: `resizable` also exports `useGroupRef` and the `ResizableGroupHandle` type. _From Baton_
- **F8** `feat` Forward positioner options in PopoverContent: PopoverContent forwards the positioner's `sticky`, `anchor`, `collisionPadding` and `collisionAvoidance`. _From Duet_
- **F2** `bug` Keep filtered list scrolled to highlight: The highlight layer parks at the top of the list once it has faded, so a filtered list is no longer scrollable to the old row. _From Duet_
- **F1** `bug` Custom copy for CodeBlock: CodeBlock takes a `copy` prop that replaces the clipboard write and an `onCopyError` callback for a refused copy. _From Duet_
- **Site llms.txt** `chore` glaze.amitkap.com/llms.txt tells agents how to install Glaze, theme it and import each component, with links to the Showcase, Studio, Storybook and package README. (`apps/web/public/llms.txt`)
- **Home page canonical and share tags** `chore` The home page declares `https://glaze.amitkap.com/` as its canonical URL (Google had picked the retired glaze-studio.amitkap.com) and has Open Graph and Twitter tags with the Glaze icon. (`apps/web/index.html`)
- **Site robots.txt and sitemap** `chore` glaze.amitkap.com serves its own `robots.txt` (with the sitemap) and a `sitemap.xml` of the home page, Showcase, Studio and Storybook. (`apps/web/public/`)

- Site: Umami analytics on the home page, Showcase and Studio, counted only on glaze.amitkap.com, with `glaze-` events on the home page's main links.
- Home page: top bar and footer links open in a new tab; "Components" is now "Showcase" and Storybook is gone from both.
- Site: glaze.amitkap.com is the only address; the old `glaze-studio.amitkap.com` is detached.
- Home page: "Glaze" capitalised in 700 in the top bar; the icing keeps one shape at every width (pinned to the right edge) and its tuning panel opens only with `?icing`; a bigger hero title (up to 72px); a plainer footer in the page's flavour, with no icing, links in two columns and the version beside the licence.
- Studio: the round-drop mark replaces the illustrated donut in the brand lockup, the sign-in poster and the sign-in dialog (pink in the lockup, ink on the frosting posters).
- New app icon: a round donut whose hole is a teardrop, the drop that cut through its top, with a small highlight; Glaze pink on the home page's dark indigo, under a gloss layer. Studio and the home page serve it as favicon and touch icon, and the home page's top bar and footer use the mark; source and render scripts in `scripts/app-icon`.
- Home page v2: a conveyor hero, flavours that re-theme the whole page, components with live previews, a Studio section and the footer. The old page stays at `v1.html`. 3e45b09
- Showcase: collapsible side-panel sections, a curated overview, and utility wrappers hidden from the side panel. 3e45b09
- Showcase: the side panel grouped into sections. #41

## 0.5.0 (2026-11-29)

- Duet catch-up: 10 components, 14 fixes, compact spacing back on the 4px grid, and `--sunken`. #39 _From Duet_ (catch-up entries below)
  - Components: theme boundary (1.1), panel section (1.2), number field (1.3), alignment grid (1.4), font pickers (1.5), colour field (1.6), property row (1.7), gradient editor (1.8), code block (2.10), status dot (2.11).
  - Fixes: `.light` forces light on a subtree (2.1), `base.css` without Geist (2.2), `themeScriptHash` (2.3), `usePanelRef` from `resizable` (2.4), bare `data-selected` (2.5), disabled submenu triggers (2.6), `CSPProvider` re-exported (2.7), one-thumb `Slider` for a number (2.8), no "▼" in the select trigger's text (2.9), `returnMenuFocus` (2.12), toggle group item focus ring (2.13), vertical toggle group arrow keys (2.14).
  - Tokens: compact keeps the 4px grid (3.1), `--sunken` (3.3).
- Home page, Studio files page, showcase side panel, one-site deploy. #38
- Studio: brand-following charts, Surfaces/Borders tint, chart stories. #37

## 0.4.0 (2026-11-05)

- Export `theme/catalog` and `theme/consumers`. #28
- Glaze Studio: Simple panel, theme library, export, Components tab. #27
- Studio builds against the published package, shows its version, and redeploys on Cloudflare after each release. #30 #31
- Repo clean-up: one architecture doc, new README and docs, dead code dropped. #32 #33
- InsetSlider and the glaze-component skill. #26
- Glaze v4: the Nova theme, Glaze Studio and kit updates. #24
- Dependency updates. #17 #29

## 0.3.0 (2026-10-15)

- Showcase: a curated component grid; token and component polish. #20

## 0.2.0 – 0.2.2 (2026-10-11 – 2026-10-12)

- Customizable sidebar, ColorPicker, opaque dark borders. #16
- CI: token check, lint, typecheck and build on PRs and `main`. #3
- Apps refactored for readability. #18 #19

## 0.1.0 – 0.1.1 (2026-10-07)

- First releases.
