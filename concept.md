---
name: Glaze
status: develop
kind: product
phase: iterate
version: 0.5.0
open: 18
track: personal
platform: npm
interest: My own component library, shared by Duet and my website, with a Studio to restyle it
next: Pick the 0.6.0 scope from the 18 open items (all from Duet so far)
repo: "https://github.com/amit-kap/glaze"
source:
updated: 2026-12-04
---

# Glaze

> A React component library for designers and developers, with Glaze Studio to restyle every component from one place.

## About
Glaze is a React component library built on shadcn/ui and Base UI, themed entirely through CSS custom properties. One set of shared settings applies across every component; a component only diverges through a named adjustment. Glaze Studio edits a theme against the default Nova look, previews it on the real components and exports it. Published on npm as `@amit-kap/glaze` (v0.4.0). *(draft: rewrite in your words when you look at it)*

Live: [Home](https://glaze.amitkap.com) · [Studio](https://glaze.amitkap.com/studio) · [Components](https://glaze.amitkap.com/showcase) · [Storybook](https://glaze.amitkap.com/storybook)

Details: `README.md`, `prd.md`, `docs/architecture.md`.

## Decisions
- 2026-11-29: Concept added as an existing project (started at D1, no research). Folder moved from `CompLIbs/glaze` to the top of Projects.
- 2026-12-03: Moved to the Projects develop flow: product, iterate phase, version 0.5.0 (the npm version). Added `backlog.md`, `changelog.md`, `decisions.md` and the `CLAUDE.md` pointer. Duet's open catch-up entries moved into the backlog as N1–N4, F1–F8 and T1–T6, with detail in `docs/requests/duet.md`; every project that uses Glaze now writes to this backlog.
- 2026-12-03: Added `prd.md` (what Glaze is and how it must behave, with 3 OPEN questions, including what 1.0 means) and `plan.md` (the build record, frozen at 0.5.0). `PRODUCT.md` stays as the impeccable skill's overview.
- 2026-12-03: One naming rule: uppercase only for files tools look for (`README.md`, `AGENTS.md`, `CLAUDE.md`), lowercase for workflow files. `BACKLOG.md`, `CHANGELOG.md` and `DECISIONS.md` became lowercase; `PRODUCT.md` was removed, since `prd.md` covers it (it is in git history).
