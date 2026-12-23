import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// An option's `attrs` reach its radio, and `itemClassName` sizes the options of
// an icon rail. Both are shown in the component's stories.
const showcase = `http://localhost:${ports.showcase}/`

async function open(page: Page, story: string) {
  await page.goto(`${showcase}#/segmented-control/stories`)
  return page.locator(`[data-story="${story}"]`)
}

test.describe("SegmentedControl options", () => {
  test("take their own id, name and attributes on the radio", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const story = await open(page, "OptionAttributes")
    const radios = story.getByRole("radio")

    await expect(radios.nth(0)).toHaveAttribute("id", "preview-fit")
    await expect(page.locator("#preview-fit")).toHaveCount(1)
    await expect(radios.nth(1)).toHaveAttribute("data-testid", "preview-768")
    await expect(radios.nth(1)).toHaveAccessibleName("Tablet")
    // An id beside a `render` element.
    await expect(radios.nth(2)).toHaveAttribute("id", "preview-390")
    await expect(radios.nth(2)).toHaveAttribute("title", "Phone")
    await expect(page.locator("#preview-390")).toHaveCount(1)

    await radios.nth(2).click()
    await expect(radios.nth(2)).toBeChecked()
    await page.keyboard.press("ArrowLeft")
    await expect(radios.nth(1)).toBeChecked()
    await expect(radios.nth(1)).toBeFocused()
    tracked.expectNone()
  })

  test("can be a tooltip trigger and stay one radio group", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const story = await open(page, "IconRail")
    const layers = story.getByTestId("rail-layers")
    const theme = story.getByTestId("rail-theme")

    await expect(story.getByRole("radio")).toHaveCount(3)
    await expect(theme).toHaveRole("radio")
    await expect(theme).toHaveAccessibleName("Theme panel")
    await expect(theme).toHaveAttribute("id", "rail-theme")

    const tip = page.locator("[data-slot=tooltip-content]")
    await theme.hover()
    await expect(tip).toHaveText("Theme")
    await theme.click()
    await expect(theme).toBeChecked()
    await expect(layers).not.toBeChecked()

    await page.mouse.move(0, 0)
    await expect(tip).toHaveCount(0)
    await page.keyboard.press("ArrowUp")
    await expect(layers).toBeChecked()
    await expect(layers).toBeFocused()
    await expect(tip).toHaveText("Layers")
    tracked.expectNone()
  })

  for (const density of ["comfortable", "compact"]) {
    test(`a ${density} icon rail sizes its items with itemClassName`, async ({
      page,
    }) => {
      const story = await open(page, "IconRail")
      const rail = story.locator("[data-slot=segmented-control]")
      await rail.evaluate(
        (node, value) => node.setAttribute("data-density", value),
        density
      )
      // 32px items, 4px from each side of a 40px rail and 4px apart.
      const boxes = () =>
        rail.evaluate((node) => {
          const track = node.getBoundingClientRect()
          return {
            width: track.width,
            height: track.height,
            items: [...node.querySelectorAll("[role=radio]")].map((item) => {
              const box = item.getBoundingClientRect()
              return [box.x - track.x, box.y - track.y, box.width, box.height]
            }),
          }
        })
      await expect.poll(boxes).toEqual({
        width: 40,
        height: 112,
        items: [
          [4, 4, 32, 32],
          [4, 40, 32, 32],
          [4, 76, 32, 32],
        ],
      })
    })
  }
})

test.describe("SegmentedControl fullWidth", () => {
  test("shares the width equally between icon-only options", async ({
    page,
  }) => {
    const story = await open(page, "FullWidthIconOnly")
    const control = story.locator("[data-slot=segmented-control]")
    // How far the options are from each other in width, and how much of the
    // track they leave empty beyond its 2px padding on each side.
    await expect
      .poll(() =>
        control.evaluate((node) => {
          const widths = [...node.querySelectorAll("[role=radio]")].map(
            (item) => item.getBoundingClientRect().width
          )
          return {
            options: widths.length,
            uneven: Math.round(Math.max(...widths) - Math.min(...widths)),
            empty: Math.round(
              node.getBoundingClientRect().width -
                widths.reduce((sum, width) => sum + width, 4)
            ),
          }
        })
      )
      .toEqual({ options: 3, uneven: 0, empty: 0 })
  })
})
