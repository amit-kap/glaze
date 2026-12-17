# Glaze: decisions

Technical choices that `prd.md` and `docs/architecture.md` do not settle, from 2026-12-03 on. Numbered and never renumbered; a changed choice gets a new entry that names the one it replaces. Earlier design choices are in `docs/architecture.md`.

Agents search this file for a number; they never read it whole.

## Site

1. The home page and the Showcase overview are pre-rendered at build time with React's `renderToString`, from a second `vite build --ssr` of the same app, and `scripts/prerender.mjs` writes the markup into the built `index.html`. Reason: crawlers and agents that do not run JavaScript saw about 7 words; server rendering reuses the app as it is, with no headless browser in the build and no second copy of the content. Not chosen: a Playwright snapshot (needs a browser in CI, captures animation state) and a hand-written static fallback (drifts from the page).
2. The home page hydrates its pre-rendered HTML; the Showcase renders afresh over it with `createRoot`. Reason: the home page always starts in Glaze, dark, with nothing saved (`storageKey={false}`), so the server and the browser agree; the Showcase's route comes from the hash and its theme from the visitor's saved settings, so its markup can differ. The Showcase's pre-render also puts Glaze's no-flash theme script first in its page so the pre-rendered overview shows in the visitor's theme.
3. `llms-full.txt` is generated at the home page's build by `scripts/glaze-llms.mjs --full`, from the component sources and stories, and is not committed. Its example for a component is the shortest story that renders the component directly. Reason: one extractor already reads exports, variants and parts for Storybook's llms files, so both stay in step with the code.

## Components

4. Ghost controls hover (and, on a `Button`, expand) with `--hover-fill`, 8% of the text colour over transparent, not with `--accent`; quiet fields (`variant="quiet"` on `Input`, `NativeSelect`, `SelectTrigger`) hover with it too. Reason: `--accent` is a fixed lightness, 0.015 to 0.06 away from `background`, `card` and `sidebar`, so it vanished on some surfaces; a share of the text colour reads on every surface in light and dark. `--hover-fill` is derived, not a theme input. Other accent hovers (menu items, toggles) are unchanged.
5. `StatusDot` shows `paused` as a half-filled dot and `waiting` as a hollow ring, neither pulsing. Reason: a state must not rest on hue alone; shape and fill separate them from `active` and `busy`.
6. `ListRow` is one `--control-md` tall (32px, 28px in compact density), not a fixed 28px, and has no indent or tree prop: a tree pads the row by the icon slot and gap for each level. Reason: row height follows density like every control; the first consumers run compact. A tree wants its own chevron and keyboard model, which belongs in a tree component.
7. `Badge` heights are fixed (`h-5`, `h-4` for `size="sm"`) and carry no vertical padding. Reason: the old `py-0.5` was off the 4px grid and never changed the height.

## Tokens

8. `--list-gap` is an optional input with a fallback of 0 in the `list-stack` utility, not a value set by Nova, and `list-stack` spaces rows with `margin-block-start` on every row after the first rather than a flex `gap`. Reason: rows touch by default so nothing changes until a theme sets it; margins work on cmdk's wrapper elements and on menu popups without changing their layout mode.
9. `--motion-ambient` is a theme input scaled by `--motion-scale` (not `--fade-scale`), and `animate-breathe` is always used as `motion-safe:animate-breathe`. Reason: a loop is movement that never ends, so reduced motion should stop it, not keep it like a fade; `motion-safe:` also leaves the element at full opacity rather than frozen mid-fade at a zero duration.
10. `--delay-loading` is not scaled by `--motion-scale`, and `loading-delay` is a transition from `@starting-style`, not a keyframe animation. Reason: the delay decides whether a mark shows at all, which reduced motion has no reason to change; a transition leaves the element free to keep its own animation (the spin), and a browser without `@starting-style` shows the mark at once, which is the safe failure.
11. Nova's `--typeface-mono` starts with `Menlo`, not `ui-monospace` or `SFMono-Regular`. Reason: Chromium does not resolve `ui-monospace`, and `SFMono-Regular` exists only where SF Mono was installed by hand, so the same build showed SF Mono on one Mac and Menlo on the next (about 3px wider per 16 characters at caption size) and broke screenshot baselines. Not chosen: bundling a mono face (adds weight to every install for a face most systems already have).
12. `--row-md` and `--row-sm` are derived (5.5 and 5 spacing units, rounded to whole pixels), not theme inputs, and `ListRow` stays one `--control-md` tall with no row-size prop. Reason: they follow density like the control heights and round like the switch sizes, so compact never draws a half pixel; no consumer needs them yet, and naming a `ListRow` size prop before one does would fix a choice early.

## Colour

13. Work-state colours are generic names (`neutral`, `info`, `progress`, `done`, `attention`, `error`) picked by `data-status`, not one app's board states; `done`, `attention` and `error` follow `--success`, `--warning` and `--destructive`, so a theme sets five hues, not eight. Reason: Baton's board (inbox, open, in progress, done, needs input) maps onto them, and a theme that sets the feedback colours gets matching states for free.
14. `status-surface` mixes in oklab, with `--status-tint` fixed at 5% in light and 4% in dark. Reason: Baton found oklch mixing toward the background bent every hue pink; the tint is a structural ratio, not a theme choice.

## Panels

15. A panel's controls change size through `data-control-size` on a container, which resets `--control-xs` (the height panel fields use) to `--control-md` or `--control-lg`, not through a `size` prop on each panel component. Reason: Duet's working fix already set `--control-sm` on its panel; one attribute reaches every field, picker and icon button, including ones the caller composes. Not chosen: a `size` prop threaded through `ColorField`, `FontPicker`, `GradientEditor` and the rows.
16. `PanelSection` keeps its content unpadded; `--panel-padding` sets its header and is there for content to use (`px-(--panel-padding)`). Reason: padding the content would shift every existing panel.

## Studio

17. When Studio is built against the published package, a component that exists in `packages/ui` but not in the package resolves to an empty stand-in, and its showcase tile is left out of the Components screen (`apps/studio/vite.config.ts`). Reason: the Components screen shares the showcase's tiles, which show new components before they are released; the deploy must show only what is on npm, and it must still build.

## Consolidation

18. A component that does the same job as another is removed, with no alias left behind: `IconSwitch`, `InsetSlider`, `Sheet`, `HoverCard`, `NativeSelect`, `AspectRatio`, `ColorSelector`, `BubbleGroup` and `ColorPickerPopover` (Amit's picks, 2026-12-17). Reason: two ways to do one thing drift apart, and an alias keeps both alive. Projects stay on the version they pin until they move. It replaces the mention of `NativeSelect` in decision 4.
19. `SegmentedControl` is a radio group and `ToggleGroup` is always multiple. Reason: it was built from tabs, so a screen reader announced tabs with no panels, and every single-choice `ToggleGroup` had to block deselecting by hand.
20. Popups share `lib/popup-styles.ts` and text-field boxes share `fieldWithinState` in `lib/control-styles.ts`. `fieldWithinState` follows the text field inside the box, not every child. Reason: a disabled button in an input group must not fade the whole group.

## Font picker

21. `FontFamilyPicker` draws its list with `@tanstack/react-virtual`, for flat and grouped lists alike, and places rows with `top` rather than a transform. Reason: Base UI's own virtualized example uses it, it has no styles of its own, and one path means one behaviour to test; the highlight layer measures layout positions, which a transform does not change. Not chosen: `react-virtuoso` (measures with the popup's opening scale, which needed the scale switched off) and a second picker component.
22. Requests for canvas-editor parts (ruler, comment pin, fill field, icon picker, row separator) stay in Duet (Amit, 2026-12-17). Reason: one app uses them.

## Brand

23. The Glaze mark is "Tile B": a rounded block with a glaze coat on top, two drips of different lengths, and a gap between coat and block in every variant (Amit, 2026-12-17). Colours are pink `#FE6CCB` and indigo `#370277`; one-colour versions are black, white, pink and indigo. The master is the `Selected: Tile B` board on the Glaze app icon canvas (https://claude.ai/artifact/8LTgECxYnbrKorNm8xoL1S). Reason: it says "a coat over a component", and the gap lets the same shape work in one colour. Not chosen: the same mark with no gap, which needs two colours. It replaces the Round drop donut in Studio, on the home page and in the icons; the archived `v1.html` keeps its illustrated donut. The favicon is the pink mark alone, with no tile, so it fills all 16px; the app icon is the pink mark on an indigo tile.

## Control sizes

24. Controls come in three sizes, `xs`, `default` and `lg`, 8px apart: 24, 32 and 40px, and 24, 28 and 36px in compact density. `--control-sm`, the `sm` and `icon-sm` sizes, `mini` and NumberField's `md` are gone, with no alias (Amit, 2026-12-17). Reason: 24, 28, 32 and 36px were too close to tell apart, and each control had its own default (Button 32, Tabs 36, SegmentedControl and NumberField 28). Three steps of 8px read as three sizes, and a default Tabs now lines up with a default Button. `default` is the default everywhere, including SegmentedControl and NumberField. Not chosen: 30px, which would put `default` on a half step of the 4px unit and break the whole-pixel rule in compact.
25. `--control-md` keeps its formula (`--control-height` times density, 32px); `--control-lg` is two spacing steps above it and `--control-xs` is `max(md - 2 steps, 6 steps)`. Reason: the old 28px `sm` was only the compact twin of the 32px default (compact `default` is 28px), so the two blurred; in compact `md` falls to 28px but `xs` stays at 24px, because a control shorter than that is too small to hit and read. Themes that set `--control-height` still work: `xs` and `lg` follow it. `xs` text is caption (12px), `default` and `lg` text is body (14px) in every control; text entry stays 16px on touch at all sizes.
26. Tabs and SegmentedControl take the control height for the whole track, so the item inside is 4px shorter (8px at `lg`), with 2px padding (4px at `lg`) so it stays on whole pixels. Reason: the track is what the eye compares with a button beside it. Sizes of things that are not control heights keep their own names: Avatar, Badge, Card, AlertDialog, Switch, ColorSwatch, Item, the Attachment card, Slider and `SidebarMenuSubButton`; `SidebarMenuButton` is a menu row and keeps `default`, `sm` and `lg`.

## Compact everywhere

27. Rows sized by text plus padding use a `row-fit` utility that works the block padding out from a row height (`max(0px, (var(--row-fit, var(--row-lg)) - 1lh) / 2)`), instead of a fixed `h-*`. Reason: a menu or select row whose label wraps must still grow, and a fixed height would clip it; with one line the row is exactly 28px (24px compact), and in normal density the padding is the 4px it was. Command items set `--row-fit` to `--control-md`. Group headings inside menus, select and combobox (`Label`, 24 to 28px) stay as they are: they are text, not rows. Compact makes no change to text sizes, padding or gaps.
28. `--row-lg` is `--control-md` minus one `--space` (28px, 24px compact), derived like `--row-md`. Reason: `--control-md` falls 4px in compact while a spacing step does not, so the row falls with it and stays a step under the default control; it replaces the two `calc(var(--control-md) - var(--spacing))` that T43 left. The inset Slider derives from its thumb (`--control-unit` steps, even pixels): capsule one step taller, hit area six, so thumb and capsule centre on whole pixels in compact. The icon-collapsed sidebar is `--control-md` plus four steps wide so its buttons stay centred. A DataTable `compact` header holds its sort button one step inside the row, because a button as tall as the row adds the half pixel of the collapsed border.
