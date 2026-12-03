# Glaze: build plan

The record of how Glaze was built, up to 0.5.0 (2026-11-29). Frozen: work after 0.5.0 is in `backlog.md` and `changelog.md`.

## Approach

A monorepo run with turbo. The library lives in `packages/ui`; the apps are `apps/studio`, `apps/showcase`, `apps/storybook` and `apps/web`. `scripts` holds the checks, the package build, the release and the Studio deploy.

The library is built on Base UI and shadcn/ui conventions, with Tailwind CSS 4 and React 19 as peers. All appearance is CSS custom properties: tokens, plus the Nova theme as default.

A settings catalog (`packages/ui/src/theme/catalog.ts`) is the single list of editable settings. Studio, Storybook and the CSS export read it.

Components start from `npx shadcn@latest add`, then are converted to Glaze tokens by hand. Studio runs in the browser with no backend and stores themes in `localStorage`.

Hosting is one Cloudflare Workers project, `glaze-studio`, built from `main` with `npm run build:site`. GitHub Pages mirrors the home page, showcase and Storybook.

## Risks

1. A hard-coded value or forbidden class slips into a component. Guard: `npm run check:tokens`, also run in CI.
2. The settings catalog drifts from the CSS or the components. Guard: `npm run check:catalog`.
3. A new public path is missing from the build, so consumers cannot import it. Guard: the export list in `scripts/glaze-build.mjs`.
4. Studio shows something users cannot get from npm. Guard: Studio builds against the published package and shows its version in the top bar.
5. Exported themes outlive the version that made them. Guard: the baseline comment in generated CSS, and `glazeBaseline` kept in step by `check:catalog`.
6. Saved themes are lost when the Studio address changes. Guard: theme files; export at the old address and import at the new one.
7. A release publishes a broken build. Guard: the Release workflow checks and builds before publishing.
8. Theme work breaks existing components. Guard: the refactor keeps public APIs; Storybook has a story per component and `npm run test:e2e` covers home, showcase and Studio.

## Milestones

- [x] 0.1.0-0.1.1 (2026-10-07): first releases of the library.
- [x] 0.2.0-0.2.2 (2026-10-11 to 2026-10-12): customizable sidebar, ColorPicker, opaque dark borders, and CI with the token check, lint, typecheck and build.
- [x] 0.3.0 (2026-10-15): a curated component grid in the showcase, with token and component polish.
- [x] 0.4.0 (2026-11-05): the Nova theme, Glaze Studio (Simple panel, theme library, export, Components tab), `InsetSlider`, and `theme/catalog` and `theme/consumers` exports.
- [x] 0.5.0 (2026-11-29): Duet catch-up (10 components, 14 fixes, compact spacing back on the 4px grid, `--sunken`), a home page, a Studio files page and a one-site deploy.

## Delivery

1. Bump `version` in `packages/ui/package.json` and `glazeBaseline` in `packages/ui/src/lib/config.ts`, and merge to `main`.
2. The Release workflow (`.github/workflows/release.yml`) checks, builds, publishes `@amit-kap/glaze` to npm with trusted publishing, commits the build to the `release` branch and tags `v<version>`.
3. It waits for npm to list the version, then calls the Cloudflare deploy hook so Studio rebuilds on it.

Studio is at https://glaze.amitkap.com/studio, part of one site with `/showcase` and `/storybook`. A push to `main` also rebuilds it.

Dependabot opens weekly update PRs, and CI runs on each.

## Review

Shipped by 0.5.0: the library with the Nova theme, Glaze Studio, the showcase, Storybook, the `init` CLI and the one-site deploy on Cloudflare.

Actual use: Duet and the personal website use it. Duet's needs came back as the 0.5.0 catch-up and the open items in `backlog.md`.

Decision: continue. Glaze stays in iterate below 1.0 until Amit decides what 1.0 means (prd Open).
