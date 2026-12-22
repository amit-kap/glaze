import { expect, test, type Page } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// Opens the picker of a story with its trigger `below` px above the window's
// bottom edge, and returns where the trigger and the popup ended up.
async function openAt(page: Page, story: string, below: number) {
  const trigger = page
    .locator(`[data-story="${story}"]`)
    .getByRole("combobox")
    .first()
  await trigger.evaluate((el, bottom) => {
    el.style.position = "fixed"
    el.style.left = "400px"
    el.style.zIndex = "20"
    el.style.bottom = `${bottom}px`
    el.style.width = "240px"
  }, below)
  await trigger.click()
  const popup = page.locator('[data-slot="combobox-content"]')
  await expect(page.getByRole("option").first()).toBeVisible()
  // Wait for the opening zoom to finish and the position to settle.
  await popup.evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished))
  )
  const read = async () => ({
    side: await popup.getAttribute("data-side"),
    popup: (await popup.boundingBox())!,
    trigger: (await trigger.boundingBox())!,
  })
  return read()
}

async function close(page: Page) {
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toHaveCount(0)
}

for (const story of ["Grouped", "Default"]) {
  test(`a font picker near the bottom opens above at full height (${story})`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/font-picker/stories`)
    const roomy = await openAt(page, story, 500)
    expect(roomy.side).toBe("bottom")
    await close(page)

    // Little room below, and some: a short list would fit there. The repeat
    // checks that nothing is left over from the opening before.
    for (const below of [40, 120, 120, 200]) {
      const low = await openAt(page, story, below)
      expect(low.side).toBe("top")
      expect(low.popup.height).toBeCloseTo(roomy.popup.height, 0)
      expect(low.popup.y).toBeGreaterThanOrEqual(0)
      expect(low.popup.y + low.popup.height).toBeLessThanOrEqual(low.trigger.y)
      await close(page)
    }
  })
}

test("in a window too short for the list, it takes the side with more room", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 300 })
  await page.goto(`${showcase}#/font-picker/stories`)
  for (const [below, side] of [
    [60, "top"],
    [200, "bottom"],
  ] as const) {
    const got = await openAt(page, "Grouped", below)
    expect(got.side, `${below}px below`).toBe(side)
    // It fills that side and stays inside the window.
    const room = side === "top" ? got.trigger.y : below
    expect(got.popup.height).toBeGreaterThan(room - 20)
    expect(got.popup.height).toBeLessThanOrEqual(room)
    expect(got.popup.y).toBeGreaterThanOrEqual(0)
    expect(got.popup.y + got.popup.height).toBeLessThanOrEqual(300)
    // The list scrolls, and the current family is in view.
    await expect(
      page.getByRole("option", { name: "Family 1000" })
    ).toBeInViewport()
    await close(page)
  }
})
