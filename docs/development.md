# Developing Glaze

How to work in this repository. For using the library, see the
[README](../README.md); for the design and the rules components follow, see
[architecture.md](architecture.md).

## Repository structure

| Path             | Contents                                                     |
| ---------------- | ------------------------------------------------------------ |
| `packages/ui`    | The Glaze library: components, tokens and themes             |
| `apps/studio`    | Glaze Studio, the theme editor ([studio.md](studio.md))      |
| `apps/showcase`  | A grid of every component, and a page for each from stories  |
| `apps/storybook` | Storybook with a story for every component                   |
| `apps/web`       | The Glaze home page (also the target for `shadcn add`)       |
| `scripts`        | Checks, the package build, the release and the Studio deploy |

## Commands

```bash
npm install
npm run dev                 # every app at once; the home page's links need the others running
npm run dev -w web          # http://localhost:5173, the home page
npm run dev -w studio       # http://localhost:5186
npm run dev -w showcase     # http://localhost:5180
npm run dev -w storybook    # http://localhost:6006
npm run check:tokens        # fail on any class the token contract forbids
npm run test:e2e            # Playwright acceptance tests for home, showcase and Studio
npm run build:site          # the whole site into _site/, as it is deployed
npm run test:site           # build the site, then test its routes
npm run check:catalog       # the settings catalog matches the CSS and the components
npx turbo lint typecheck build
```

CI (`.github/workflows/ci.yml`) runs the two checks, lint, typecheck and build.

The home page and the showcase build twice: `build` for the browser, then their `postbuild` builds again with `--ssr`, which `scripts/prerender.mjs` uses to write the page's HTML into `dist/index.html` (decisions 1–2). A component that reads `window` or `document` while rendering breaks this build; read them in an effect. The home page's build also writes `dist/llms-full.txt` (`scripts/glaze-llms.mjs --full`).

## Architecture

Layers, the theme model, the settings and the component rules are in
[architecture.md](architecture.md). Read it before changing components, tokens
or themes. The rules for text sizes, weights and colours are in its
[Typography](architecture.md#typography) section; `check:tokens` enforces them.

The settings catalog is `packages/ui/src/theme/catalog.ts`. Storybook, Studio
and the CSS export read it, so a new or renamed setting is added there first.
`npm run check:catalog` verifies that every catalog entry exists in the CSS,
that everything Nova sets is editable, and that `theme/consumers.ts` matches
what the components use (`--write` regenerates it).

## Adding components

```bash
npx shadcn@latest add button -c apps/web
```

This places the component in `packages/ui/src/components` with stock shadcn
classes. Convert it to Glaze tokens by hand (radius, text size, shadow and
motion each have a Glaze utility, and colours come from the system tokens),
then run `npm run check:tokens`, which names every class the contract forbids.
A value no token covers becomes a component token. Every new component also
needs a `<component>.stories.tsx` (the showcase shows each story on the component's page), a cell for the showcase's grid (a small demo in `apps/showcase/src/cells`) and a tile in `apps/showcase/src/tiles.tsx` for Studio's Components tab.

## Motion

Every duration and easing comes from a motion token; `check:tokens` rejects literal timings and `transition-all`. Pick the token by what moves:

| Motion                                              | Duration                                                                                                                    | Easing                    | Used by                                                                                                                                         |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Hover, focus and colour changes                     | default (`--duration-base`)                                                                                                 | `ease-standard`           | buttons, toggles, inputs, tab labels                                                                                                            |
| A highlight or indicator travelling between targets | `--duration-fast` (highlight, hover pill), `--duration-moderate` (tab indicator)                                            | `ease-spring`             | menu highlight (`highlight-scope`), tab hover pill (`highlight-scope` following the pointer), tab indicator                                     |
| A small popup fading in                             | `--duration-fade-fast`                                                                                                      | tw-animate default        | menus, select, combobox, popover, tooltip                                                                                                       |
| A dialog and its overlay fading in                  | `--duration-fade-moderate`                                                                                                  | tw-animate default        | dialog, alert dialog (the drawer overlay follows `--drawer-duration`)                                                                           |
| The same popup leaving                              | `--duration-exit-*` (fast, moderate for dialogs) on `data-closed`                                                           | tw-animate default        | as above                                                                                                                                        |
| A working or live indicator looping                 | `--duration-ambient` (`--motion-ambient`, 1600ms a cycle)                                                                   | `ease-standard`           | `animate-breathe` (opacity 1 to 0.3, alternating); `StatusDot` busy                                                                             |
| A loading or placeholder mark looping               | `--loop-spin-duration`, `--loop-pulse-duration`, `--loop-blink-duration` (shares of `--motion-ambient`: 1000, 2000, 1250ms) | linear / pulse / ease-out | `animate-loop-spin` (Spinner, toast icon; a pulse under reduced motion), `animate-loop-pulse` (Skeleton), `animate-loop-blink` (InputOTP caret) |
| A loading mark appearing                            | `--delay-loading` (150ms wait), then `--duration-fade-fast`                                                                 | `ease-standard`           | `loading-delay` utility; `useLoadingDelay` in `Spinner`                                                                                         |
| A panel opening or resizing                         | `--duration-moderate`                                                                                                       | `ease-standard`           | collapsible, accordion; sidebar (width, offcanvas slide, rail, group label, menu buttons; `ease-linear`)                                        |
| The same panel closing                              | `--duration-close-moderate` (moderate times the exit ratio, moves, so it stops)                                             | as above                  | as above, on the state it closes to (`data-closed`, `group-data-[state=collapsed]`)                                                             |
| A large surface sliding                             | component tokens, each a formula on a speed input (below)                                                                   | `ease-enter`              | drawer, toast, navigation menu, message scroller                                                                                                |

Rules:

- **The bigger the thing that moves, the slower it moves.** Small state changes use `fast`, travelling indicators `moderate`, surfaces `slow`.
- **Exits are quicker than enters** (`--motion-exit-scale`, 0.75), so a dismissal reads as final rather than the entrance replayed. A fade leaves with `--duration-exit-*`; movement (a height or width) closes with `--duration-close-*`, which scales with `--motion-scale`.
- **Component timings are formulas on the speeds, never milliseconds.** `--toast-duration` is moderate x 1.25, `--toast-stack-duration` slow x 5/3, `--message-scroller-duration` moderate x 2, `--drawer-duration` slow x 1.5, `--drawer-release-duration` slow x 4/3 and `--navigation-menu-duration` moderate x 1.75 (250, 500, 400, 450, 400 and 350ms in Nova), so a theme's speeds and Studio's Motion choice move them. They are derived next to `--duration-*` in `tokens.css`, so an element that sets `--motion-slow` re-derives them. A theme can still set one outright.
- **Reduced motion keeps fades and drops movement.** `--motion-scale` goes to 0, so `--duration-*` stops; `--fade-scale` stays 1, so `--duration-fade-*` and `--duration-exit-*` keep running, and popups lose their zoom and slide but still fade. Use a `fade` duration only for opacity and colour.
- **Move with `transform`, `opacity` and colour.** Animate layout (`width`, `height`, insets) only when the size itself is the information (progress, collapsible, the tab indicator's width).
- **Weight changes reserve their width.** A label that gets heavier with state goes through `reserveWeight()` (`lib/label.ts`), so its neighbours never shift.
- **Shared patterns are utilities:** `highlight-scope` with `useHighlightLayer()` (one highlight per list: the hook measures the current row, the utility draws and moves the layer) and `icon-swap` (two-icon crossfade). Reuse them instead of hand-rolling the effect.

## Showcase and Storybook

`apps/showcase` opens on a grid of every component. `apps/showcase/src/tiles.tsx`
holds larger tiles, built from `apps/showcase/src/demos`, which only Studio's
Components tab shows. Each component's page (`#/button`) renders its Storybook
stories by group, so a new story appears there once it is in a group. The pages
live in `apps/showcase/src/variants` and are not part of Studio. Stories start
closed: put an open one's `defaultOpen` in its args, which the showcase drops.

`apps/showcase/src/variants/sections.ts` is the one list of components: the
grid, the side panel, the arrows and search all take their sections and order
from it. A new component goes there first, and the type check then asks for its
cell. A page finds its story file by the component's id, and its sections,
order and labels in the two JSON files below.

The chart cell loads by itself, because its library is a quarter of the page's
script. What nearly every component uses goes into one file, `base`
(`vite.config.ts`).

`apps/showcase/src/search` is the top bar's search. `aliases.ts` holds what other
libraries call each component, and `similar.ts` what to show under "Similar"; a
name that does not exist fails the type check.

`apps/showcase/src/cells` holds a smaller demo of every component for the grid
page ([showcase.md](showcase.md)), with the size of its cell. Only
the showcase uses them. `e2e/cells.spec.ts` checks that every component has one
and that each one fits its cell.

Every component in `packages/ui` has a story in `apps/storybook/src/stories`.
Every story is in one group in `apps/storybook/src/story-groups.json`: Variants,
Sizes, States or Compositions (with other components, or a worked example). The
showcase uses the groups. A fifth group, Storybook, holds the stories the
showcase leaves out because another one shows the same. Every other story has a
label, and the prop that makes it so, in `apps/storybook/src/story-labels.json`.
Write one story per size, state or variant. `npm run lint` fails when a story has
no group or no label.
The toolbar has the **Mode** and **Density** switches; link to a state with
`&globals=mode:dark;density:compact`.

The whole site is one deploy at <https://glaze.amitkap.com>: the home page at
the root, then `/showcase`, `/studio` and `/storybook`. `npm run build:site`
builds it into `_site/` (see [studio.md](studio.md) for the hosting).
GitHub Pages (`.github/workflows/pages.yml`) still publishes the home page,
showcase and Storybook at <https://amit-kap.github.io/glaze/> as a mirror.

## Dependencies

Dependabot (`.github/dependabot.yml`) opens weekly pull requests: one for all
minor and patch updates, one per major update, and one for GitHub Actions. CI
runs on each; merge when it passes.

## Releasing

Releases run in GitHub Actions (`.github/workflows/release.yml`):

1. Bump `version` in `packages/ui/package.json` (and `glazeBaseline` in
   `packages/ui/src/lib/config.ts`, which `check:catalog` keeps in step) and
   merge it to `main`. The same commit adds the release at the top of
   `## Unreleased` in `changelog.md`, as an item with the next free ID:
   ``- **T<number>** `chore` Release <version> to npm: `@amit-kap/glaze` <version> was published on <date>, with every item below this line down to the previous release.``
   The items above the newest such line are not on npm yet.
2. The Release workflow sees that `v<version>` doesn't exist yet. It checks,
   builds, publishes to npm with
   [trusted publishing](https://docs.npmjs.com/trusted-publishers) (no token or
   2FA code; the package gets provenance), then commits the build to the
   `release` branch and tags it `v<version>`.
3. It then waits for npm to list the version and asks Cloudflare to rebuild
   Glaze Studio on it.

It can also be started by hand from the Actions tab; a version that's already
tagged is skipped. One-time setup: on npmjs.com, add a trusted publisher to
`@amit-kap/glaze` for this repository and the workflow file `release.yml`.

To release from your machine instead: `npm run release:glaze -- --npm --push`
(prompts for your npm two-factor code). `npm run build:glaze` builds
`packages/ui/dist` without releasing.

Notes:

- The package exports only what `scripts/glaze-build.mjs` lists. A new public
  path (like `theme/catalog`) must be added there, or consumers can't import it.
- npm installs a Git repository from its root, so releases live on the
  `release` branch, which contains only the built package.
- The published package has its own README (`packages/ui/PACKAGE_README.md`),
  the full usage guide: setup by hand, runtime switching, theming. The repo
  README is a short front page that links to it. The package README and
  `THIRD_PARTY_NOTICES.md` are what npm shows.
