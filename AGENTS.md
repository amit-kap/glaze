# Glaze

Verify: `npm run check:tokens && npm run check:catalog && npx turbo lint typecheck build`

Glaze is a React component library (shadcn/ui on Base UI, themed through CSS
custom properties) and Glaze Studio, its theme editor. Read `README.md` first,
then `docs/architecture.md` before changing components, tokens or themes.

## Where things are

- `packages/ui`: the library. `src/theme/catalog.ts` is the settings catalog.
- `apps/studio`: Glaze Studio (`docs/studio.md`). `apps/showcase`: component
  tiles, shared with Studio's Components tab. `apps/storybook`: stories.
- `scripts`: checks, package build, release, Studio deploy build.

## Rules

- Releases happen by bumping `version` in `packages/ui/package.json` and merging to `main` (`docs/development.md`). Never publish by hand.
- Components carry no visual decisions. Every colour, radius, size, type,
  shadow and motion value is a token. `npm run check:tokens` enforces this on
  the library, stories, showcase and Studio; run it before committing.
- A new or renamed setting goes in `packages/ui/src/theme/catalog.ts` first;
  `npm run check:catalog` verifies it.
- A new public import path (like `theme/catalog`) must be added to the exports
  in `scripts/glaze-build.mjs`, or the published package can't be imported.
- Studio's preview frame is the only themed area; its toolbar and panel are
  not. Studio follows the published package when deployed, so it must not use
  anything that is not in the latest release.
- Before opening a pull request: `npx turbo lint typecheck build`.

## Develop flow

Glaze follows the Projects develop flow (`~/Personal/Projects/_process/develop.md`) as a product in the iterate phase. `prd.md` says what Glaze is and how it must behave, and is kept current; `plan.md` is the build record, frozen at 0.5.0. Its version is the npm version in `packages/ui/package.json`; there is no separate build number.

**Start of every session**

1. Read this file, the header of `concept.md`, and `backlog.md`.
2. If the **Inbox** has new lines, tidy them into open items (ID, type, group) and show Amit before other work. A line from another project starts with `(from <Project>)`; the item keeps that tag.
3. Never read `changelog.md`, `decisions.md` or `docs/requests/` whole. Search them for the ID you need.

**Finishing an item**

1. One item per branch and PR, squash-merged into `main`.
2. Remove it from `backlog.md` and add one line under **Unreleased** in `changelog.md`, with the PR number and, for a request, the project it came from.
3. A change in behaviour updates `prd.md` in the same PR. A choice `prd.md` and `docs/architecture.md` do not settle goes in `decisions.md`.

**At a release:** the **Unreleased** heading in `changelog.md` becomes the version and date. For every released item that came from another project, add one line to that project's `backlog.md` Inbox: `(from Glaze) <version> has <ID> <name>: swap your copy for it.`

**End of every session:** update the header of `concept.md`: `next`, `open` (open backlog items), `version`, `updated`.

**Requests from other projects:** a project that uses Glaze (Duet, the personal website) adds a gap, bug or missing token as one line in the **Inbox**, starting with `(from <Project>)`. Longer detail goes in `docs/requests/<project>.md` under the item's ID once it is triaged. The requesting project commits and pushes both straight to `main` (`_process/develop.md` section 11), so a request never waits uncommitted.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
