// Pre-renders a built app's page into its HTML, so crawlers and agents that
// do not run JavaScript read the page itself (decisions.md 1). An app's
// postbuild script runs it after `vite build --ssr <entry> --outDir dist-ssr`:
//   node ../../scripts/prerender.mjs <ssr bundle> <html file>
// The bundle exports render(), which returns the app's markup; it goes into
// the page's empty <div id="root"></div>. It may also export head(), whose
// markup goes first in <head>.

import { readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const [bundle, htmlFile] = process.argv.slice(2).map((p) => resolve(p))
if (!bundle || !htmlFile) {
  console.error("Usage: node scripts/prerender.mjs <ssr bundle> <html file>")
  process.exit(1)
}

const { render, head } = await import(pathToFileURL(bundle).href)
const markup = render()
const html = readFileSync(htmlFile, "utf8")
const empty = '<div id="root"></div>'
if (!html.includes(empty)) {
  console.error(`${htmlFile} has no empty ${empty}`)
  process.exit(1)
}
let page = html.replace(empty, `<div id="root">${markup}</div>`)
if (head) page = page.replace("<head>", `<head>\n    ${head()}`)
writeFileSync(htmlFile, page)
rmSync(dirname(bundle), { recursive: true, force: true })
console.log(`Pre-rendered ${htmlFile} (${markup.length} characters)`)
