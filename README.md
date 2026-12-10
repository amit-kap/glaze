# Glaze

> A React component library for designers and developers, with Glaze Studio to restyle every component from one place.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/glaze-banner-dark.png">
  <img alt="Glaze — the style layer for your components" src=".github/assets/glaze-banner-light.png">
</picture>

The full guide, with features, the quick start for users of the library and the repository map, is in `docs/guide.md`.

## Run

```bash
npm run dev
npm run test:e2e
```

## Install

```bash
npm install
```

Users of the library run `npx @amit-kap/glaze init` in their own project.

## Deploy

A release is made by bumping `version` in `packages/ui/package.json` and `glazeBaseline` in `packages/ui/src/lib/config.ts` and merging to `main`. The Release workflow then checks, builds and publishes `@amit-kap/glaze` to npm. Studio is at https://glaze.amitkap.com/studio and is built with `npm run build:site` on Cloudflare. Steps are in `docs/development.md`.
