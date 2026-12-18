import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// The Sidebar collapsed to icons is a rail: every row's leading icon, avatar
// or mark must sit on one vertical line, whatever the row's size. The page is
// the showcase's dev-only rail.html, one Sidebar with a row of each size and
// kind of leading element (apps/showcase/src/rail.tsx).
const rail = `http://localhost:${ports.showcase}/rail.html`

const variants = ["sidebar", "floating", "inset"] as const
const densities = ["comfortable", "compact"] as const
const dirs = ["ltr", "rtl"] as const

// Rows led by a plain icon.
const iconRows = [
  "default",
  "sm",
  "lg",
  "badge",
  "lg-action",
  "outline",
  "active",
]
const allRows = [...iconRows, "lg-avatar", "lg-mark"]

/** The centre of each row's leading element, from the rail's start edge. */
function centres(page: Page) {
  return page.evaluate(() => {
    const frame = document
      .querySelector("[data-slot=sidebar-container]")!
      .getBoundingClientRect()
    const rtl = document.dir === "rtl"
    const out: Record<string, { centre: number; button: number; off: number }> =
      {}
    for (const row of document.querySelectorAll<HTMLElement>("[data-row]")) {
      const lead = row.querySelector("[data-lead]")!.getBoundingClientRect()
      const button = row.getBoundingClientRect()
      const from = (x: number) => (rtl ? frame.right - x : x - frame.left)
      out[row.dataset.row!] = {
        centre: from(lead.left + lead.width / 2),
        button: button.width,
        // how far the element's centre is from its button's
        off: lead.left + lead.width / 2 - (button.left + button.width / 2),
      }
    }
    return out
  })
}

for (const variant of variants) {
  for (const density of densities) {
    for (const dir of dirs) {
      test(`icon rail lines up: ${variant}, ${density}, ${dir}`, async ({
        page,
      }) => {
        const tracker = trackErrors(page)
        await page.goto(
          `${rail}?variant=${variant}&density=${density}&dir=${dir}`
        )
        await expect(page.locator("[data-row=default]")).toBeVisible()
        await page.waitForTimeout(400)
        const expanded = await centres(page)

        await page.keyboard.press("Control+b")
        await expect(
          page.locator("[data-slot=sidebar][data-state=collapsed]")
        ).toHaveCount(1)
        await page.waitForTimeout(600)
        const collapsed = await centres(page)

        // every row's leading element has the centre of the default row's
        const anchor = collapsed.default.centre
        for (const name of allRows) {
          expect(
            Math.abs(collapsed[name].centre - anchor),
            `${name} centre ${collapsed[name].centre}, default ${anchor}`
          ).toBeLessThanOrEqual(0.5)
          // and sits in the middle of its button
          expect(Math.abs(collapsed[name].off), `${name} off`).toBeLessThan(0.5)
          // each row is one control wide, so nothing is cut off
          expect(collapsed[name].button).toBe(collapsed.default.button)
        }

        // How far an icon slides when the rail collapses: none at normal
        // density, and the 2px that centre it in the narrower compact button.
        // The small row's icon is 4px narrower, so it is the other way round.
        for (const name of iconRows) {
          const slide = (density === "compact") === (name === "sm") ? 0 : 2
          const moved = Math.abs(collapsed[name].centre - expanded[name].centre)
          expect(
            Math.abs(moved - slide),
            `${name} moved ${moved}, not ${slide}`
          ).toBeLessThanOrEqual(0.5)
        }
        tracker.expectNone()
      })
    }
  }
}

test("icon rail lines up on the right side", async ({ page }) => {
  await page.goto(`${rail}?side=right`)
  await expect(page.locator("[data-row=default]")).toBeVisible()
  await page.keyboard.press("Control+b")
  await page.waitForTimeout(600)
  const collapsed = await centres(page)
  for (const name of allRows) {
    expect(
      Math.abs(collapsed[name].centre - collapsed.default.centre),
      name
    ).toBeLessThanOrEqual(0.5)
  }
})
