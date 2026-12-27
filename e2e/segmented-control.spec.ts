import { expect, test, type Locator, type Page } from "@playwright/test"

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

test.describe("SegmentedControl ghost", () => {
  const paint = (node: Element, pseudo?: string) => {
    const style = getComputedStyle(node, pseudo)
    return {
      background: style.backgroundColor,
      image: style.backgroundImage,
      shadow: style.boxShadow,
      padding: style.padding,
      radius: style.borderRadius,
    }
  }
  const clear = "rgba(0, 0, 0, 0)"
  // A token as the browser computes it, read off the node itself.
  const token = (node: Element, name: string) => {
    const probe = node.appendChild(document.createElement("span"))
    probe.style.backgroundColor = `var(${name})`
    const color = getComputedStyle(probe).backgroundColor
    probe.remove()
    return color
  }
  // The painted colour at the top middle of an option, inside its border and
  // clear of its icon.
  async function pixel(page: Page, option: Locator) {
    const box = (await option.boundingBox())!
    const shot = await page.screenshot({
      clip: { x: box.x + box.width / 2, y: box.y + 3, width: 1, height: 1 },
      animations: "disabled",
    })
    return page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const context = document.createElement("canvas").getContext("2d")!
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, 1, 1).data[0]
    }, shot.toString("base64"))
  }

  test("draws no track and no pill, the checked option on the muted fill", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const story = await open(page, "GhostToolbar")
    const control = story.locator("[data-slot=segmented-control]")
    const radios = control.getByRole("radio")
    await expect(control).toHaveAttribute("data-variant", "ghost")

    expect(await control.evaluate(paint)).toEqual({
      background: clear,
      image: "none",
      shadow: "none",
      padding: "0px",
      radius: "0px",
    })
    await expect(control).not.toHaveAttribute("data-highlight")
    await expect(control.locator("[data-highlighted]")).toHaveCount(0)
    expect(
      await control.evaluate(
        (node) => getComputedStyle(node, "::after").content
      )
    ).toBe("none")

    const muted = await control.evaluate(token, "--muted")
    await expect
      .poll(async () => (await radios.nth(0).evaluate(paint)).background)
      .toBe(muted)
    expect((await radios.nth(0).evaluate(paint)).shadow).toBe("none")
    expect((await radios.nth(1).evaluate(paint)).background).toBe(clear)

    const gaps = await radios.evaluateAll((nodes) =>
      nodes
        .slice(1)
        .map(
          (node, index) =>
            node.getBoundingClientRect().left -
            nodes[index]!.getBoundingClientRect().right
        )
    )
    expect(gaps).toEqual([4, 4, 4])
    tracked.expectNone()
  })

  for (const scheme of ["light", "dark"] as const) {
    test(`tells the checked option from a hovered one on a popover, ${scheme}`, async ({
      page,
    }) => {
      const story = await open(page, "GhostToolbar")
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle("dark", dark),
        scheme === "dark"
      )
      const radios = story.getByRole("radio")
      await radios.nth(1).hover()
      // Every transition has run.
      await page.waitForTimeout(500)
      const rest = await pixel(page, radios.nth(2))
      const hovered = await pixel(page, radios.nth(1))
      const checked = await pixel(page, radios.nth(0))
      // Further from the surface than a hover is, by a step that shows.
      expect(Math.abs(checked - rest)).toBeGreaterThan(
        Math.abs(hovered - rest) + 6
      )
      // And its own hover keeps it.
      await radios.nth(0).hover()
      await page.waitForTimeout(500)
      expect(await pixel(page, radios.nth(0))).toBe(checked)
    })
  }

  test("is as big as an icon Button at each size", async ({ page }) => {
    const story = await open(page, "GhostSizes")
    const measure = (node: Element) => {
      const box = node.getBoundingClientRect()
      const icon = node.querySelector("svg")!.getBoundingClientRect()
      return {
        size: [box.width, box.height],
        radius: getComputedStyle(node).borderRadius,
        icon: [icon.width, icon.height],
      }
    }
    for (const density of ["comfortable", "compact"]) {
      for (const size of ["xs", "default", "lg"]) {
        const row = story.locator(`[data-size-row=${size}]`)
        await row.evaluate(
          (node, value) => node.setAttribute("data-density", value),
          density
        )
        const button = await row.getByRole("button").evaluate(measure)
        for (const radio of await row.getByRole("radio").all())
          expect(await radio.evaluate(measure), `${density} ${size}`).toEqual(
            button
          )
      }
    }
  })

  for (const [dir, name] of [
    ["ltr", "GhostToolbar"],
    ["rtl", "GhostRightToLeft"],
  ] as const) {
    test(`is one tab stop whose arrow keys move and choose, ${dir}`, async ({
      page,
    }) => {
      const story = await open(page, name)
      const radios = story.getByRole("radio")
      const [next, previous] =
        dir === "ltr"
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"]

      await expect(radios.first()).toHaveCSS("direction", dir)
      await expect(story.locator("[role=radio][tabindex='0']")).toHaveCount(1)
      await radios.first().focus()
      await page.keyboard.press(next)
      await expect(radios.nth(1)).toBeFocused()
      await expect(radios.nth(1)).toBeChecked()
      await page.keyboard.press(previous)
      await expect(radios.first()).toBeChecked()
      // One tab leaves the control, and the way back lands on the chosen one.
      await page.keyboard.press("Tab")
      await expect(story.locator("[role=radio]:focus")).toHaveCount(0)
      await page.keyboard.press("Shift+Tab")
      await expect(radios.first()).toBeFocused()
    })
  }

  test("keeps the focus ring of the first and last option whole", async ({
    page,
  }) => {
    const story = await open(page, "GhostToolbar")
    const control = story.locator("[data-slot=segmented-control]")
    // Too narrow for its options, so it scrolls.
    await control.evaluate((node) => {
      ;(node as HTMLElement).style.width = "80px"
    })
    const radios = control.getByRole("radio")
    const whole = (index: number) =>
      control.evaluate((node, at) => {
        const root = node.getBoundingClientRect()
        const option = node.querySelectorAll("[role=radio]")[at]!
        const box = option.getBoundingClientRect()
        const style = getComputedStyle(option)
        return (
          box.left >= root.left &&
          box.right <= root.right &&
          box.top >= root.top &&
          box.bottom <= root.bottom &&
          style.borderColor !== "rgba(0, 0, 0, 0)"
        )
      }, index)

    await radios.first().focus()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await expect(radios.last()).toBeFocused()
    await expect.poll(() => whole(3)).toBe(true)
    for (let step = 0; step < 3; step++) await page.keyboard.press("ArrowLeft")
    await expect(radios.first()).toBeFocused()
    await expect.poll(() => whole(0)).toBe(true)
  })
})
