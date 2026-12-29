![Glaze: the style layer for your components](.github/assets/glaze-banner.svg)

> A React component library for designers and developers, with Glaze Studio to restyle every component from one place.

**[Home](https://glaze.amitkap.com)** · **[Studio](https://glaze.amitkap.com/studio)** · **[Components](https://glaze.amitkap.com/showcase)** · **[Storybook](https://glaze.amitkap.com/storybook)** · **[npm](https://www.npmjs.com/package/@amit-kap/glaze)**

Glaze is built on [shadcn/ui](https://ui.shadcn.com) and [Base UI](https://base-ui.com). Every color, corner, size, font, shadow and motion value is a CSS custom property, so one set of settings restyles everything.

**Where it stands:** the latest release is [`@amit-kap/glaze` 0.10.0](https://www.npmjs.com/package/@amit-kap/glaze), and Studio is in alpha.

- **73 components**, from buttons and forms to charts, chat and color tools, each with a story and a live demo. They support right-to-left pages.
- **Nova**, the one built-in theme, in light and dark and in two densities. A theme can also apply to just part of a page.
- **Glaze Studio** edits a theme on the real components and exports it as CSS or a config file.
- **A command line tool** that adds Glaze, and your own theme, to a project.

**Coming from 0.6?** Version 0.7.0 merged components that did the same job, so nine names are gone. [Decision 18](docs/decisions.md#consolidation) lists them, and the [changelog](changelog.md) says what replaces each one.

More: [guide](docs/guide.md) · [package README](packages/ui/PACKAGE_README.md) · [architecture](docs/architecture.md) · [Studio](docs/studio.md) · [development](docs/development.md)

## Run

Needs Node 20.19 or later. This starts every app; add `-w studio` (or `web`, `showcase`, `storybook`) for one.

```bash
npm install
npm run dev
```

| App              | Address               | What it is            |
| ---------------- | --------------------- | --------------------- |
| `apps/web`       | http://localhost:5173 | The home page         |
| `apps/showcase`  | http://localhost:5180 | Every component, live |
| `apps/studio`    | http://localhost:5186 | Glaze Studio          |
| `apps/storybook` | http://localhost:6006 | The stories           |

The library itself is in `packages/ui`. Before committing, run the checks and the browser tests:

```bash
npm run check:tokens && npm run check:catalog && npx turbo lint typecheck build
npm run test:e2e
```

## Install

To use Glaze in your own project, with React 19 and Tailwind CSS 4:

```bash
npx @amit-kap/glaze init
```

This installs the package, imports the styles and wraps your app in `ThemeProvider`. Then use a component:

```tsx
import { Button } from "@amit-kap/glaze/components/button"
```

To use a theme made in Studio, export its config and run:

```bash
npx @amit-kap/glaze init --config glaze.config.json
```

## Deploy

1. Raise the version in `concept.md`, in `packages/ui/package.json` and in `glazeBaseline` in `packages/ui/src/lib/config.ts`, all to the same number, and push to `main`.
2. The Release workflow checks, builds and publishes the package to npm, and tags the version.
3. It then asks Cloudflare to rebuild https://glaze.amitkap.com. Studio there runs on the published package, not on the source.

Never publish by hand. The details are in [docs/development.md](docs/development.md#releasing).
