import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

const word = "a".repeat(100)
const sentence =
  "Your changes were saved to the shared project folder and everyone on the team can open them now."

async function open(page: Page, dir: "ltr" | "rtl", query: object = {}) {
  const params = new URLSearchParams({ action: "true", ...query })
  await page.goto(`${showcase}#/toast?${params}`)
  await page.evaluate(async (dir) => {
    document.documentElement.dir = dir
    await document.fonts.ready
  }, dir)
}

const show = (page: Page) =>
  page.getByRole("button", { name: "Show toast" }).click()

const toasts = (page: Page) => page.locator('[data-slot="toast"]')

/** What is wrong with each toast's layout. Empty when the text is inside it,
    clear of its buttons, and the toast is as tall as the text needs. */
const faults = (page: Page) =>
  toasts(page).evaluateAll((nodes) =>
    nodes.flatMap((toast, index) => {
      const part = (slot: string) =>
        toast.querySelector<HTMLElement>(`[data-slot="toast-${slot}"]`)!
      const box = toast.getBoundingClientRect()
      const content = part("content")
      const found: string[] = []
      for (const slot of ["title", "description"]) {
        const text = part(slot)
        const range = document.createRange()
        range.selectNodeContents(text)
        // The lines as drawn, which can spill out of the element's own box.
        for (const line of range.getClientRects()) {
          if (line.left < box.left || line.right > box.right)
            found.push(`${index} ${slot} leaves the toast`)
          if (line.top < box.top || line.bottom > box.bottom)
            found.push(`${index} ${slot} is taller than the toast`)
          for (const name of ["action", "close"]) {
            const button = part(name).getBoundingClientRect()
            if (line.left < button.right && line.right > button.left)
              found.push(`${index} ${slot} runs under ${name}`)
          }
        }
      }
      if (content.scrollHeight > content.clientHeight)
        found.push(`${index} content is clipped`)
      return [...new Set(found)]
    })
  )

const heights = (page: Page) =>
  toasts(page).evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().height)
  )

for (const dir of ["ltr", "rtl"] as const) {
  test.describe(`Toast long word, ${dir}`, () => {
    for (const slot of ["title", "description"]) {
      test(`wraps inside the toast in the ${slot}`, async ({ page }) => {
        const tracked = trackErrors(page)
        await open(page, dir, { [slot]: word })
        await show(page)
        await expect.poll(() => faults(page)).toEqual([])
        // Taller than a toast with a line each.
        await expect
          .poll(async () => (await heights(page))[0])
          .toBeGreaterThan(90)

        // A custom layout may leave out the column's `min-w-0`.
        await toasts(page)
          .locator(`[data-slot="toast-${slot}"]`)
          .evaluate((node: HTMLElement) => {
            node.parentElement!.style.minWidth = "auto"
          })
        await expect.poll(() => faults(page)).toEqual([])
        tracked.expectNone()
      })
    }

    test("keeps its height in a stack, closed and open", async ({ page }) => {
      await open(page, dir, { title: word, description: word })
      await show(page)
      await expect.poll(() => faults(page)).toEqual([])
      const [tall] = await heights(page)
      await page
        .getByRole("textbox", { name: "Title", exact: true })
        .fill("Saved")
      await page.getByRole("textbox", { name: "Description" }).fill("Done")
      await show(page)
      await expect(toasts(page)).toHaveCount(2)

      // Closed: the long toast is behind, at the height of the one in front.
      await expect
        .poll(async () => {
          const [front, back] = await heights(page)
          return front < tall && back < tall
        })
        .toBe(true)

      await toasts(page).first().hover()
      await expect(toasts(page).first()).toHaveAttribute("data-expanded")
      await expect
        .poll(async () => (await heights(page))[1])
        .toBeCloseTo(tall, 0)
      await expect.poll(() => faults(page)).toEqual([])
      // The open stack leaves room for the wrapped height.
      await expect
        .poll(async () => {
          const front = (await toasts(page).nth(0).boundingBox())!
          const back = (await toasts(page).nth(1).boundingBox())!
          return front.y - (back.y + back.height)
        })
        .toBeGreaterThan(0)
    })

    test("still wraps a sentence at its spaces", async ({ page }) => {
      await open(page, dir, { title: sentence, description: sentence })
      await show(page)
      await expect(toasts(page)).toHaveCount(1)
      for (const slot of ["title", "description"]) {
        const [now, before] = await toasts(page)
          .locator(`[data-slot="toast-${slot}"]`)
          .evaluate((node: HTMLElement) => {
            const lines = () => {
              const range = document.createRange()
              range.selectNodeContents(node)
              return [...range.getClientRects()].map((r) => [r.top, r.width])
            }
            const now = lines()
            // As it wrapped with no rule for long words.
            node.style.overflowWrap = "normal"
            return [now, lines()]
          })
        expect(now.length).toBeGreaterThan(1)
        expect(now).toEqual(before)
      }
    })
  })
}
