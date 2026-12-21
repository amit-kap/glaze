import { expect, test } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// Text that used to be a faded colour is now a plain token. Each is measured
// where it is drawn: its colour over the layers behind it, as WCAG contrast.
const cases = [
  {
    page: "tabs",
    name: "Tabs trigger",
    sel: "[data-slot=tabs-trigger]:not([data-active]):not([disabled])",
  },
  {
    page: "segmented-control",
    name: "SegmentedControl option",
    sel: "[data-slot=segmented-control] [role=radio]:not([data-checked]):not([data-disabled])",
  },
  {
    page: "sidebar/stories",
    name: "Sidebar group label",
    sel: "[data-story] [data-slot=sidebar-group-label]",
  },
  {
    page: "alert/stories",
    name: "Alert error description",
    sel: '[data-slot=alert][class*="text-destructive"] [data-slot=alert-description]',
  },
  {
    page: "attachment/stories",
    name: "Attachment error text",
    sel: "[data-state=error] [data-slot=attachment-description]",
  },
]

for (const mode of ["light", "dark"]) {
  for (const c of cases) {
    test(`${c.name} reads at 4.5:1 or more (${mode})`, async ({ page }) => {
      await page.goto(`${showcase}#/${c.page}`)
      await page.evaluate(
        (mode) =>
          document.documentElement.classList.toggle("dark", mode === "dark"),
        mode
      )
      await page.waitForLoadState("networkidle")
      const node = page.locator(c.sel).first()
      await expect(node).toBeVisible()
      await node.scrollIntoViewIfNeeded()

      const ratio = await node.evaluate((n) => {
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
      console.log(`${c.name} ${mode}: ${ratio.toFixed(2)}:1`)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    })
  }
}
