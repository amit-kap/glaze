// Renders icon.svg and mark.svg to the app icons Studio and the home page serve.
// Run: PW_CHANNEL=chrome node scripts/app-icon/render.mjs && python3 scripts/app-icon/make-icons.py
import { chromium } from "playwright"
import { mkdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const here = fileURLToPath(new URL(".", import.meta.url))
const svg = readFileSync(here + "icon.svg", "utf8")
// The favicon is the mark alone, cropped to its edges: at 16px a tile around it
// would leave the mark about 11px.
const mark = readFileSync(here + "mark.svg", "utf8").replace(
  "0 0 64 64",
  "2 2 60 60"
)
const out = here + "out"
mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } })
// rounded: a tile with corners, for the share image; square: full bleed, iOS rounds it.
for (const [name, radius] of [
  ["square", 0],
  ["rounded", 225],
]) {
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:1024px;height:1024px;border-radius:${radius}px}</style>${svg}`
  )
  await page.screenshot({
    path: `${out}/icon-${name}-1024.png`,
    omitBackground: true,
  })
}
await page.setContent(
  `<style>html,body{margin:0;background:transparent}svg{display:block;width:1024px;height:1024px}</style>${mark}`
)
await page.screenshot({ path: `${out}/mark-1024.png`, omitBackground: true })
await browser.close()
