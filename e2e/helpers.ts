import { existsSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, type Locator, type Page } from "@playwright/test"

const specs = resolve(process.cwd(), "apps/showcase/src/playground/specs")

/** Every page with a playground, the foundation pages among them. */
export const playgroundPages = readdirSync(specs)
  .map((file) => file.replace(".tsx", ""))
  .sort()

/** The route of a component's stories. A page with a playground has them at
    `#/<id>/stories`, on the dev server only (apps/showcase/src/app.tsx). */
export const storiesRoute = (id: string) =>
  existsSync(resolve(specs, `${id}.tsx`)) ? `${id}/stories` : id

/** Collect uncaught errors and console errors; assert none at the end. */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() !== "error") return
    const text = message.text()
    // Font/CDN requests can fail offline; they aren't app errors.
    if (/Failed to load resource|net::ERR_/.test(text)) return
    errors.push(text)
  })
  return {
    errors,
    expectNone: () => expect(errors, errors.join("\n")).toEqual([]),
  }
}

/** A node's text colour over the layers behind it, as a WCAG contrast ratio. */
export const textContrast = (node: Locator) =>
  node.evaluate((n) => {
    const g = Object.assign(document.createElement("canvas"), {
      width: 1,
      height: 1,
    }).getContext("2d", { willReadFrequently: true })!
    // Resolve any CSS colour (oklch, color-mix) to sRGB + alpha.
    const rgba = (css: string) => {
      g.clearRect(0, 0, 1, 1)
      g.fillStyle = "#000"
      g.fillStyle = css
      g.fillRect(0, 0, 1, 1)
      const [r, gr, b, a] = g.getImageData(0, 0, 1, 1).data
      return { r, g: gr, b, a: a / 255 }
    }
    // Layers behind the text, from the nearest ancestor outwards, until one is opaque.
    const layers: string[] = []
    for (let e: Element | null = n; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor
      if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") layers.push(bg)
      if (/^(rgb|color)\(/.test(bg) && rgba(bg).a === 1) break
    }
    let base = { r: 255, g: 255, b: 255 }
    for (const l of layers.reverse()) {
      const c = rgba(l)
      base = {
        r: c.r * c.a + base.r * (1 - c.a),
        g: c.g * c.a + base.g * (1 - c.a),
        b: c.b * c.a + base.b * (1 - c.a),
      }
    }
    const t = rgba(getComputedStyle(n).color)
    const fg = {
      r: t.r * t.a + base.r * (1 - t.a),
      g: t.g * t.a + base.g * (1 - t.a),
      b: t.b * t.a + base.b * (1 - t.a),
    }
    const lum = (c: { r: number; g: number; b: number }) => {
      const [r, gr, b] = [c.r, c.g, c.b].map((v) => {
        const x = v / 255
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * gr + 0.0722 * b
    }
    const [a, b] = [lum(fg), lum(base)]
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  })
