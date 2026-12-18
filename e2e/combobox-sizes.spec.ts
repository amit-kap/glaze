import { expect, test, type Page } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`
const sizes = ["xs", "default", "lg"] as const
const heights = {
  comfortable: { xs: 24, default: 32, lg: 40 },
  compact: { xs: 24, default: 28, lg: 36 },
}

// A Combobox takes `size` like Select: its field, and the chips box, are as
// high as a Select trigger at every size and density, and the chips fit inside.
async function measure(page: Page, size: (typeof sizes)[number]) {
  return page.getByTestId(`sizes-${size}`).evaluate((row) => {
    const h = (el: Element | null) => el!.getBoundingClientRect().height
    const trigger = row.querySelector('[data-slot="select-trigger"]')
    const input = row.querySelector('[data-slot="input-group"]')
    const chips = [...row.querySelectorAll('[data-slot="combobox-chips"]')]
    const chip = chips[0].querySelector('[data-slot="combobox-chip"]')!
    const box = chips[0].getBoundingClientRect()
    const rect = chip.getBoundingClientRect()
    return {
      select: h(trigger),
      input: h(input),
      chipsOne: h(chips[0]),
      chipsNone: h(chips[1]),
      chipsMany: h(chips[2]),
      // The chip, and its remove button, lie inside the box and on one line.
      chipInside: rect.top >= box.top && rect.bottom <= box.bottom,
      removeInside: (() => {
        const r = chip
          .querySelector('[data-slot="combobox-chip-remove"]')!
          .getBoundingClientRect()
        return r.top >= box.top && r.bottom <= box.bottom
      })(),
      inputText: h(chips[1].querySelector("input")),
    }
  })
}

for (const density of ["comfortable", "compact"] as const) {
  test(`Combobox is as high as Select at every size, ${density}`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/combobox`)
    await page.evaluate(
      (d) => document.documentElement.setAttribute("data-density", d),
      density
    )
    await expect(page.getByTestId("sizes-xs")).toBeVisible()
    for (const size of sizes) {
      const want = heights[density][size]
      const got = await measure(page, size)
      expect(got.select, `select ${size}`).toBe(want)
      expect(got.input, `input ${size}`).toBe(want)
      expect(got.chipsOne, `one chip ${size}`).toBe(want)
      expect(got.chipsNone, `no chips ${size}`).toBe(want)
      expect(got.chipInside, `chip inside ${size}`).toBe(true)
      expect(got.removeInside, `remove inside ${size}`).toBe(true)
      // Wrapped chips make the field taller.
      expect(got.chipsMany, `wrapped ${size}`).toBeGreaterThan(want)
    }
  })
}

test("Combobox text entry is 16px on touch at every size", async ({
  browser,
}) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto(`${showcase}#/combobox`)
  await expect(page.getByTestId("sizes-xs")).toBeVisible()
  for (const size of sizes) {
    const fonts = await page
      .getByTestId(`sizes-${size}`)
      .evaluate((row) => [
        ...[
          row.querySelector('[data-slot="input-group"] input')!,
          ...row.querySelectorAll('[data-slot="combobox-chip-input"]'),
        ].map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
      ])
    for (const font of fonts) expect(font, size).toBeGreaterThanOrEqual(16)
  }
  await context.close()
})
