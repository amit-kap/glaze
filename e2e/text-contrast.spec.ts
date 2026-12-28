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

// The quiet trigger takes the hover fill, the darkest thing muted text sits on.
for (const mode of ["light", "dark"]) {
  test(`a hovered quiet SelectTrigger reads at 4.5:1 or more (${mode})`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/select?variant=quiet`)
    await page.evaluate(
      (mode) =>
        document.documentElement.classList.toggle("dark", mode === "dark"),
      mode
    )
    const trigger = page
      .getByTestId("playground-preview")
      .locator("[data-slot=select-trigger]")
    await trigger.hover()
    await expect(trigger).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    await trigger.evaluate((node) =>
      Promise.all(node.getAnimations().map((a) => a.finished))
    )
    for (const part of ["select-value", "select-icon"]) {
      const ratio = await textContrast(trigger.locator(`[data-slot=${part}]`))
      console.log(`quiet ${part} hovered ${mode}: ${ratio.toFixed(2)}:1`)
      expect(ratio).toBeGreaterThanOrEqual(4.5)
    }
  })
}

for (const mode of ["light", "dark"]) {
  test(`destructive text reads at 4.5:1 or more on the surfaces (${mode})`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/colors`)
    await page.evaluate((mode) => {
      for (const surface of ["background", "card", "muted"]) {
        const box = document.createElement("div")
        box.className = mode
        box.style.background = `var(--${surface})`
        const text = document.createElement("span")
        text.dataset.surface = surface
        text.className = "text-destructive"
        text.textContent = "Delete"
        box.append(text)
        document.body.append(box)
      }
    }, mode)
    for (const surface of ["background", "card", "muted"]) {
      const ratio = await textContrast(
        page.locator(`[data-surface="${surface}"]`)
      )
      console.log(`destructive on ${surface} ${mode}: ${ratio.toFixed(2)}:1`)
      expect(ratio, surface).toBeGreaterThanOrEqual(4.5)
    }
  })
}

// A chart mark is a graphic, so 3:1 is enough.
test("chart colors have 3:1 or more on a card in dark, and light is as it was", async ({
  page,
}) => {
  await page.goto(`${showcase}#/colors`)
  await page.evaluate(() => {
    for (const mode of ["light", "dark"]) {
      const card = document.createElement("div")
      card.className = `${mode} bg-card`
      for (let n = 1; n <= 5; n++) {
        const mark = document.createElement("span")
        mark.dataset.mark = `${mode}-${n}`
        mark.style.color = `var(--chart-${n})`
        card.append(mark)
      }
      document.body.append(card)
    }
  })
  const light: string[] = []
  for (let n = 1; n <= 5; n++) {
    const ratio = await textContrast(page.locator(`[data-mark="dark-${n}"]`))
    expect(ratio, `chart-${n}`).toBeGreaterThanOrEqual(3)
    light.push(
      await page
        .locator(`[data-mark="light-${n}"]`)
        .evaluate((el) => getComputedStyle(el).color)
    )
  }
  expect(light).toEqual(
    [0.87, 0.556, 0.439, 0.371, 0.269].map((l) => `oklch(${l} 0 0)`)
  )
})
