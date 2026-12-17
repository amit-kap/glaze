import { expect, test } from "@playwright/test"
import { cn } from "../packages/ui/src/lib/utils"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

test.describe("Components", () => {
  test("a grouped font picker opens on its family and finds others", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/font-picker`)
    const card = page.locator('[data-story="Grouped"]')
    await card.getByRole("combobox").click()
    const list = page.getByRole("listbox")
    const current = list.getByRole("option", { name: "Family 1000" })
    await expect(current).toBeInViewport()
    await expect(current).toHaveAttribute("aria-selected", "true")
    await expect(current).toHaveAttribute("data-highlighted", "")
    // It is the middle row of the list: within half a row (14px) of its centre.
    await expect
      .poll(async () => {
        const [a, b] = [await list.boundingBox(), await current.boundingBox()]
        return Math.abs(a!.y + a!.height / 2 - (b!.y + b!.height / 2))
      })
      .toBeLessThan(14)
    // Only the rows in view are drawn.
    expect(await list.getByRole("option").count()).toBeLessThan(60)

    // The arrows move one family at a time and keep it in view.
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown")
    const next = list.getByRole("option", { name: "Family 1012" })
    await expect(next).toHaveAttribute("data-highlighted", "")
    await expect(next).toBeInViewport({ ratio: 1 })

    // The highlight is drawn behind that row.
    const drawn = await list.evaluate((node) => {
      const row = node.querySelector("[data-highlighted]")!
      const layer = Number.parseFloat(
        (node as HTMLElement).style.getPropertyValue("--highlight-y")
      )
      const top = node.getBoundingClientRect().top - node.scrollTop + layer
      return Math.abs(top - row.getBoundingClientRect().top)
    })
    expect(drawn).toBeLessThan(1.5)

    // A search looks in every group, hides empty ones and starts at the top.
    await page.keyboard.type("verd")
    await expect(list.getByRole("option")).toHaveText(["Verdana"])
    await expect(list.getByText("Catalogue")).toHaveCount(0)
    await page.keyboard.press("Enter")
    await expect(list).toHaveCount(0)
    await expect(card.getByRole("combobox")).toHaveText("Verdana")

    // Going up to the first family shows its group's title.
    await card.getByRole("combobox").click()
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowUp")
    await expect(list.getByRole("option", { name: "Arial" })).toHaveAttribute(
      "data-highlighted",
      ""
    )
    await expect(list.getByText("On this computer")).toBeInViewport()
    await page.keyboard.type("zzz")
    await expect(page.getByText("No fonts found")).toBeVisible()
  })

  test("a delayed spinner is not on the page until the delay passes", async ({
    page,
  }) => {
    await page.clock.install({ time: 0 })
    await page.goto(`${showcase}#/spinner`)
    const card = page.locator('[data-story="Delayed"]')
    const spinner = card.getByRole("status")
    await expect(spinner).toHaveCount(1)
    await page.clock.pauseAt(60_000)
    await card.getByRole("button", { name: "Show again" }).click()
    await expect(spinner).toHaveCount(0)
    await page.clock.runFor(140)
    await expect(spinner).toHaveCount(0)
    await page.clock.runFor(20)
    await expect(spinner).toHaveCount(1)
  })

  test("a solid ListRow hover is opaque and a tinted one is not", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/list-row`)
    const alpha = async (story: string) => {
      const row = page
        .locator(`[data-story="${story}"] [data-slot="list-row"]`)
        .first()
      await row.hover()
      const read = () =>
        row.evaluate((node) => {
          const context = document.createElement("canvas").getContext("2d")!
          context.fillStyle = getComputedStyle(node).backgroundColor
          context.fillRect(0, 0, 1, 1)
          return context.getImageData(0, 0, 1, 1).data[3]
        })
      await expect.poll(read).toBeGreaterThan(0)
      await page.waitForTimeout(300)
      return read()
    }
    expect(await alpha("SolidHover")).toBe(255)
    expect(await alpha("Default")).toBeLessThan(255)
  })

  test("a progress threshold sits at its value", async ({ page }) => {
    await page.goto(`${showcase}#/progress`)
    const card = page.locator('[data-story="Threshold"]')
    const track = (await card
      .locator('[data-slot="progress-track"]')
      .boundingBox())!
    const tick = (await card
      .locator('[data-slot="progress-threshold"]')
      .boundingBox())!
    expect((tick.x - track.x) / track.width).toBeCloseTo(0.8, 1)
    expect(tick.height).toBeGreaterThan(track.height)
  })

  test("merging classes keeps the micro size beside a text colour", () => {
    expect(cn("text-micro", "text-muted-foreground")).toBe(
      "text-micro text-muted-foreground"
    )
    expect(cn("text-body", "text-micro")).toBe("text-micro")
  })

  test("success and warning text is readable on its own tint", async ({
    page,
  }) => {
    await page.goto(showcase)
    const ratios = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d")!
      const light = (color: string) => {
        context.fillStyle = "#fff"
        context.fillRect(0, 0, 1, 1)
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) =>
          v / 255 <= 0.04045
            ? v / 255 / 12.92
            : ((v / 255 + 0.055) / 1.055) ** 2.4
        )
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const style = getComputedStyle(document.documentElement)
      return ["--success", "--warning"].map((token) => {
        const color = style.getPropertyValue(token).trim()
        const tint = color.replace(")", " / 0.15)")
        return (light(tint) + 0.05) / (light(color) + 0.05)
      })
    })
    for (const ratio of ratios) expect(ratio).toBeGreaterThan(4.5)
  })
})
