# Glaze

The develop process is in `../AGENTS.md`. Read it first.

Verify: `npm run check:tokens && npm run check:catalog && npx turbo lint typecheck build`

## Rules

1. Glaze is a React component library (shadcn/ui on Base UI, themed through CSS custom properties) and Glaze Studio, its theme editor. Read `README.md` first, then `docs/architecture.md` before changing components, tokens or themes.
2. `packages/ui` is the library, and `packages/ui/src/theme/catalog.ts` is the settings catalog. `apps/studio` is Glaze Studio (`docs/studio.md`). `apps/showcase` holds the component tiles, shared with Studio's Components tab. `apps/storybook` holds the stories. `scripts` holds the checks, the package build, the release and the Studio deploy build.
3. Components carry no visual decisions. Every colour, radius, size, type, shadow and motion value is a token. `npm run check:tokens` enforces this on the library, stories, showcase and Studio; run it before committing.
4. A new or renamed setting goes in `packages/ui/src/theme/catalog.ts` first; `npm run check:catalog` verifies it.
5. A new public import path (like `theme/catalog`) must be added to the exports in `scripts/glaze-build.mjs`, or the published package can't be imported.
6. Studio's preview frame is the only themed area; its toolbar and panel are not. Studio follows the published package when deployed, so it must not use anything that is not in the latest release.
7. Every new component has a `<component>.stories.tsx`, a tile in `apps/showcase/src/tiles.tsx` and a cell in `apps/showcase/src/cells`. The other acceptance criteria in `docs/prd.md` hold for every change.
8. Glaze has one version, for the project and npm. A release raises it in `concept.md`, in `packages/ui/package.json` and in `glazeBaseline` in `packages/ui/src/lib/config.ts`. The push to `main` publishes it (`docs/development.md`). Never publish by hand.
9. A change in behaviour updates `docs/prd.md` in the same change. A choice that `docs/prd.md` and `docs/architecture.md` do not settle goes in `docs/decisions.md`.
10. Items from other projects start their body with `(from <Project>)`. Longer detail (what, where, why, suggested API) goes in `docs/requests/<project>.md`. Never read `docs/requests/` whole; search it for the item you need.
11. The changelog line for an item that came from another project names that project.
12. At a release, for every released item that came from another project, add an Inbox item to `../<project>/backlog.md` whose body starts `(from Glaze) <version> has <item name>: swap your copy for it.`
13. Turborepo differs from what you may know. Before changing Turborepo configuration or commands, resolve the `turbo` package from a workspace that depends on it (`node -p "require.resolve('turbo/package.json')"`), read `docs/README.md` inside it, and heed deprecation notices.
14. A change that breaks the code of people who use Glaze goes out only in a major. Its item stays off `main` and waits in Needs input until Amit gives the major.
15. The design guardrails are in `apps/showcase/src/guardrails/rules.ts`, shown on the showcase's Guardrails page. Follow them in anything visible. Each rule's `check` says what catches a break: only `now` is enforced (`npm run check:tokens`), so go over the others yourself.
