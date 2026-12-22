import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`
const studio = `http://localhost:${ports.studio}/`

const setMode = (page: Page, mode: "light" | "dark") =>
  page.evaluate((mode) => {
    document.documentElement.classList.toggle("dark", mode === "dark")
    document.documentElement.classList.toggle("light", mode === "light")
  }, mode)

/** Colours as the browser paints them, so any two notations compare. */
const painted = (element: Locator, values: string[]) =>
  element.evaluate(
    (node, values) =>
      values.map((value) => {
        const probe = node.appendChild(document.createElement("i"))
        probe.style.color = value
        const color = getComputedStyle(probe).color
        probe.remove()
        return color
      }),
    values
  )

/** The pixel at the middle of each of four squares of the top left tile. */
async function squares(page: Page, surface: Locator, size: number) {
  await surface.evaluate((node) => {
    ;(node as HTMLElement).style.cssText +=
      ";position:fixed;top:0;left:0;z-index:2147483647;border:0;border-radius:0"
  })
  const png = await page.screenshot({
    clip: { x: 0, y: 0, width: size * 2, height: size * 2 },
  })
  return page.evaluate(
    async ({ data, size }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement("canvas")
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext("2d")!
      context.drawImage(image, 0, 0)
      const unit = image.width / (size * 2)
      return [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([x, y]) =>
        Array.from(
          context
            .getImageData(
              (x + 0.5) * size * unit,
              (y + 0.5) * size * unit,
              1,
              1
            )
            .data.slice(0, 3)
        ).join(",")
      )
    },
    { data: png.toString("base64"), size }
  )
}

test.describe("Checkerboard", () => {
  test("the theme gives the three tokens in light and dark", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/color-swatch/stories`)
    const surface = page.getByTestId("checker-surface")
    await expect(surface).toBeVisible()
    const read = () =>
      surface.evaluate((node) => {
        const style = getComputedStyle(node)
        return [
          "--checker-a",
          "--checker-b",
          "--checker-size",
          "--background",
          "--border",
        ].map((token) => style.getPropertyValue(token).trim())
      })
    const seen: string[] = []
    for (const mode of ["light", "dark"] as const) {
      await setMode(page, mode)
      const [a, b, size, background, border] = await read()
      expect(size).toBe("4px")
      expect(await painted(surface, [a, b])).toEqual(
        await painted(surface, [background, border])
      )
      seen.push(a)
    }
    expect(seen[0]).not.toBe(seen[1])
  })

  test("bg-checker paints them, in screen pixels", async ({ page }) => {
    await page.goto(`${showcase}#/color-swatch/stories`)
    const surface = page.getByTestId("checker-surface")
    await expect(surface).toBeVisible()
    await expect(surface).toHaveCSS("background-size", "auto, 8px 8px")
    await surface.evaluate((node) => {
      const style = (node as HTMLElement).style
      style.setProperty("--checker-a", "rgb(255 0 0)")
      style.setProperty("--checker-b", "rgb(0 0 255)")
      style.setProperty("--checker-size", "8px")
    })
    await expect(surface).toHaveCSS("background-size", "auto, 16px 16px")
    const [a, b] = ["255,0,0", "0,0,255"]
    expect(await squares(page, surface, 8)).toEqual([a, b, b, a])
  })

  test("a swatch and the opacity track draw the same one", async ({ page }) => {
    const recipe = (element: Locator) =>
      element.evaluate((node) => {
        const style = getComputedStyle(node)
        return { image: style.backgroundImage, size: style.backgroundSize }
      })
    await page.goto(`${showcase}#/color-picker/stories`)
    const track = page
      .getByRole("group", { name: "Opacity" })
      .locator("[data-slot=slider-track]")
      .first()
    const swatch = page.locator("[data-slot=color-picker-preview]").first()
    await expect(swatch).toBeVisible()
    for (const element of [swatch, track]) {
      const { image, size } = await recipe(element)
      // the colour or the ramp on top, the checkerboard under it
      expect(image).toMatch(/^linear-gradient\(.*repeating-conic-gradient\(/)
      expect(size).toBe("auto, 8px 8px")
      await expect(element).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    }
    expect((await recipe(track)).image).toContain("to right")
  })

  test("Studio edits them like other settings, and exports them", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await page.getByRole("button", { name: "Advanced", exact: true }).click()
    const tools = page.getByRole("navigation", { name: "Tools" })

    const exported = () =>
      page.evaluate(async () => {
        const { fresh } = await import("/src/draft.ts")
        const { themeConfig, themeCss } = await import("/src/export.ts")
        const draft = JSON.parse(
          localStorage.getItem("glaze-studio-draft-v1")!
        ) as ReturnType<typeof fresh>
        const config = themeConfig(draft, "t")
        return {
          light: config.color?.light,
          space: config.space,
          css: themeCss(draft, "t"),
        }
      })
    const preview = page
      .getByTestId("studio-editor")
      .locator("[data-theme][data-density]")
    const token = (name: string) =>
      preview.evaluate(
        (node, name) => getComputedStyle(node).getPropertyValue(name).trim(),
        name
      )
    expect((await exported()).css).not.toContain("--checker")

    await tools.getByRole("button", { name: "Colors" }).click()
    // the first group is Brand; Surfaces holds the checker rows
    await page.getByRole("button", { name: "Surfaces", exact: true }).click()
    await page.getByRole("button", { name: /^Checker base/ }).click()
    await page.getByRole("combobox", { name: "Colour format" }).first().click()
    await page.getByRole("option", { name: "HEX" }).click()
    const hex = page.getByRole("textbox", { name: "Hex" })
    await hex.fill("#ff0000")
    await hex.press("Enter")
    await expect.poll(() => token("--checker-a")).toMatch(/^oklch\(/)

    await tools.getByRole("button", { name: "Shape" }).click()
    await page
      .getByRole("button", { name: "Spacing & size", exact: true })
      .click()
    const size = page.getByRole("spinbutton", { name: "Checker size in px" })
    await expect(size).toHaveValue("4")
    await size.fill("8")
    await expect.poll(() => token("--checker-size")).toBe("8px")

    await expect
      .poll(async () => (await exported()).space)
      .toEqual({ "checker-size": "8px" })
    const { light, css } = await exported()
    expect(Object.keys(light ?? {})).toEqual(["checker-a"])
    expect(css).toContain("--checker-a: oklch(")
    expect(css).toContain("--checker-size: 8px;")
    expect(css).not.toContain("--checker-b")
  })
})
