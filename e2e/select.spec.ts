import { expect, test, type Locator } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const select = `http://localhost:${ports.showcase}/#/select`

/** Where the value's first letter is, against the value's box. */
const firstLetter = (value: Locator) =>
  value.evaluate((node) => {
    const range = document.createRange()
    range.setStart(node.firstChild!, 0)
    range.setEnd(node.firstChild!, 1)
    const letter = range.getBoundingClientRect()
    const box = node.getBoundingClientRect()
    return {
      before: letter.left - box.left,
      after: box.right - letter.right,
    }
  })

for (const dir of ["ltr", "rtl"])
  for (const [language, long] of [
    ["English", "Pineapple and passion fruit sorbet with lime"],
    ["Hebrew", "אננס עם פסיפלורה ולימון טרי מאוד מהעץ שבגינה"],
  ]) {
    test(`a long ${language} Select value ends in an ellipsis, ${dir}`, async ({
      page,
    }) => {
      const errors = trackErrors(page)
      await page.goto(`${select}?placeholder=${encodeURIComponent(long)}`)
      const trigger = page
        .getByTestId("playground-preview")
        .locator('[data-slot="select-trigger"]')
      const value = trigger.locator('[data-slot="select-value"]')
      await expect(value).toHaveText(long)
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir)

      await expect(value).toHaveCSS("display", "block")
      await expect(value).toHaveCSS("overflow", "hidden")
      await expect(value).toHaveCSS("text-overflow", "ellipsis")
      expect(
        await value.evaluate((node) => node.scrollWidth - node.clientWidth)
      ).toBeGreaterThan(0)
      // The text starts on its own side, inside the box, whatever the page's.
      const { before, after } = await firstLetter(value)
      expect(
        Math.abs(language === "Hebrew" ? after : before)
      ).toBeLessThanOrEqual(1)
      errors.expectNone()
    })
  }

test("a short Select value stays on the field's side", async ({ page }) => {
  await page.goto(`${select}?placeholder=Apple`)
  const value = page
    .getByTestId("playground-preview")
    .locator('[data-slot="select-value"]')
  await expect(value).toHaveText("Apple")

  expect((await firstLetter(value)).before).toBeLessThanOrEqual(1)
  await page.evaluate(() => (document.documentElement.dir = "rtl"))
  // Right of the box, though the word itself reads from the left.
  const width = await value.evaluate((node) => node.clientWidth)
  expect((await firstLetter(value)).before).toBeGreaterThan(width / 2)

  // With an element in it the value stays a row, so an icon keeps its gap.
  await value.evaluate((node) => (node.innerHTML = "<svg></svg>Apple"))
  await expect(value).toHaveCSS("display", "flex")
})
