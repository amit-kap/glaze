# Glaze: decisions

Technical choices that `prd.md` and `docs/architecture.md` do not settle, from 2026-12-03 on. Numbered and never renumbered; a changed choice gets a new entry that names the one it replaces. Earlier design choices are in `docs/architecture.md`.

Agents search this file for a number; they never read it whole.

## Site

1. The home page and the Showcase overview are pre-rendered at build time with React's `renderToString`, from a second `vite build --ssr` of the same app, and `scripts/prerender.mjs` writes the markup into the built `index.html`. Reason: crawlers and agents that do not run JavaScript saw about 7 words; server rendering reuses the app as it is, with no headless browser in the build and no second copy of the content. Not chosen: a Playwright snapshot (needs a browser in CI, captures animation state) and a hand-written static fallback (drifts from the page).
2. The home page hydrates its pre-rendered HTML; the Showcase renders afresh over it with `createRoot`. Reason: the home page always starts in Glaze, dark, with nothing saved (`storageKey={false}`), so the server and the browser agree; the Showcase's route comes from the hash and its theme from the visitor's saved settings, so its markup can differ. The Showcase's pre-render also puts Glaze's no-flash theme script first in its page so the pre-rendered overview shows in the visitor's theme.
3. `llms-full.txt` is generated at the home page's build by `scripts/glaze-llms.mjs --full`, from the component sources and stories, and is not committed. Its example for a component is the shortest story that renders the component directly. Reason: one extractor already reads exports, variants and parts for Storybook's llms files, so both stay in step with the code.
