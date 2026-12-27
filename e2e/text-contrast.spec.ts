import { expect, test } from "@playwright/test"
import { ports } from "../playwright.config"
import { textContrast } from "./helpers"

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

      const ratio = await textContrast(node)
      console.log(`${c.name} ${mode}: ${ratio.toFixed(2)}:1`)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    })
  }
}
