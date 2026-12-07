// Renders icon.svg to the app icons Studio and the home page serve.
// Run: PW_CHANNEL=chrome node scripts/app-icon/render.mjs && python3 scripts/app-icon/make-icons.py
import { chromium } from "playwright"
import { mkdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const here = fileURLToPath(new URL(".", import.meta.url))
const svg = readFileSync(here + "icon.svg", "utf8")
const out = here + "out"
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } })
// rounded: a tile with corners, for favicons; square: full bleed, iOS rounds it.
for (const [name, radius] of [["square", 0], ["rounded", 225]]) {
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:1024px;height:1024px;border-radius:${radius}px}</style>${svg}`,
  )
  await page.screenshot({ path: `${out}/icon-${name}-1024.png`, omitBackground: true })
}
await browser.close()
