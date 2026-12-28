import { readdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test, type Locator, type Page } from "@playwright/test"

import { findPage } from "../apps/showcase/src/variants/sections"
import { ports } from "../playwright.config"
import { storiesRoute } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`
const studio = `http://localhost:${ports.studio}/`

// Every component has one story file, and so a page.
const components = readdirSync(
  resolve(process.cwd(), "apps/storybook/src/stories")
)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => file.replace(".stories.tsx", ""))

const groupSize = 10

const scale = 8
test.use({ deviceScaleFactor: scale })

const setStroke = (page: Page, value: string) =>
  page.evaluate(
    (value) =>
      document.documentElement.style.setProperty("--icon-stroke", value),
    value
  )

/** The line width a chevron really paints, in CSS pixels, at a given size:
    the ink down one column through the middle of its left arm, which runs at
    45 degrees, so the column is √2 times the line. */
async function drawnWidth(page: Page, chevron: Locator, size: number) {
  await chevron.evaluate((node, size) => {
    const svg = node as SVGElement
    svg.style.cssText = `width:${size}px;height:${size}px;position:fixed;
      top:0;left:0;z-index:2147483647;color:black;background:white;
      transition:none;transform:none;rotate:none;scale:none;translate:none`
  }, size)
  const png = await page.screenshot({
    clip: { x: 0, y: 0, width: size, height: size },
    scale: "device",
  })
  const ink = await page.evaluate(
    async ({ data, x }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement("canvas")
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext("2d")!
      context.drawImage(image, 0, 0)
      const column = context.getImageData(
        Math.round(image.width * x),
        0,
        1,
        image.height
      ).data
      let ink = 0
      for (let i = 0; i < column.length; i += 4) ink += 1 - column[i] / 255
      return ink
    },
    // x = 9 of the 24 box: halfway along the arm from (6, 9) to (12, 15)
    { data: png.toString("base64"), x: 9 / 24 }
  )
  return ink / scale / Math.SQRT2
}

/** Icons on the page that do not take the theme's width, and how many did. */
const audit = (page: Page, width: string) =>
  page.evaluate((width) => {
    const all = [...document.querySelectorAll("svg.lucide")]
    const wrong = all.filter((svg) =>
      [svg, ...svg.querySelectorAll("*")].some((node, i) => {
        const style = getComputedStyle(node)
        return (
          style.strokeWidth !== width ||
          (i > 0 && style.vectorEffect !== "non-scaling-stroke")
        )
      })
    )
    return {
      count: all.length,
      wrong: wrong.map((svg) => svg.getAttribute("class")),
    }
  }, width)

test.describe("Icon line width", () => {
  test("unset, each icon keeps Lucide's stroke and it scales", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/accordion/stories`)
    const chevron = page.locator("main svg.lucide-chevron-down:visible").first()
    await expect(chevron).toBeVisible()
    expect(
      await chevron.evaluate((svg) => [
        getComputedStyle(svg).strokeWidth,
        getComputedStyle(svg.firstElementChild!).vectorEffect,
      ])
    ).toEqual(["2px", "none"])
    for (const size of [12, 16, 24])
      expect(await drawnWidth(page, chevron, size)).toBeCloseTo(
        (2 * size) / 24,
        1
      )
  })

  test("set, the drawn line is that width at every size", async ({ page }) => {
    await page.goto(`${showcase}#/accordion/stories`)
    const chevron = page.locator("main svg.lucide-chevron-down:visible").first()
    await expect(chevron).toBeVisible()
    await setStroke(page, "1.25px")
    for (const size of [12, 14, 16, 24, 48])
      expect(await drawnWidth(page, chevron, size)).toBeCloseTo(1.25, 1)
  })

  test("a popup in a portal draws at it too", async ({ page }) => {
    await page.goto(`${showcase}#/dropdown-menu/stories`)
    await setStroke(page, "1.25px")
    const trigger = page.locator('[aria-haspopup="menu"]').first()
    await trigger.click()
    const menu = page.getByRole("menu")
    await expect(menu).toBeVisible()
    expect((await audit(page, "1.25px")).wrong).toEqual([])
  })

  // In groups, so each part has a test's time of its own.
  for (let start = 0; start < components.length; start += groupSize) {
    const group = components.slice(start, start + groupSize)
    test(`every icon of every component takes it: ${group[0]} to ${group.at(-1)}`, async ({
      page,
    }) => {
      await page.goto(showcase)
      let icons = 0
      for (const id of group) {
        await page.goto(`${showcase}#/${storiesRoute(id)}`)
        // This component's page, not the one before it, with its stories in.
        // The dev server compiles a page on its first visit, which on a busy
        // machine takes longer than an assertion's usual wait.
        await expect(page.locator("h1").first()).toHaveText(findPage(id)!.name)
        await expect(page.getByTestId("story-example").first()).toBeVisible({
          timeout: 20_000,
        })
        await setStroke(page, "1.25px")
        const found = await audit(page, "1.25px")
        expect(found.wrong, id).toEqual([])
        icons += found.count
      }
      expect(icons).toBeGreaterThan(100)
    })
  }

  test("Studio sets it on the preview only, and exports it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    const preview = page
      .getByTestId("studio-editor")
      .locator("[data-theme][data-density]")
    const icon = preview.locator("svg.lucide:visible").first()
    await expect(icon).toHaveCSS("stroke-width", "2px")

    await page.getByRole("button", { name: "Advanced", exact: true }).click()
    await page
      .getByRole("navigation", { name: "Tools" })
      .getByRole("button", { name: "Shape" })
      .click()
    await page
      .getByRole("button", { name: "Spacing & size", exact: true })
      .click()
    const field = page.getByRole("spinbutton", {
      name: "Icon line width in px",
    })
    await expect(field).toHaveValue("")
    await field.fill("1.25")
    await expect(icon).toHaveCSS("stroke-width", "1.25px")
    // Studio's own icons are not themed.
    await expect(
      page.getByRole("navigation", { name: "Tools" }).locator("svg").first()
    ).toHaveCSS("stroke-width", "2px")

    const config = () =>
      page.evaluate(async () => {
        const { fresh } = await import("/src/draft.ts")
        const { themeConfig, themeCss } = await import("/src/export.ts")
        const draft = JSON.parse(
          localStorage.getItem("glaze-studio-draft-v1")!
        ) as ReturnType<typeof fresh>
        return {
          space: themeConfig(draft, "t").space,
          css: themeCss(draft, "t"),
        }
      })
    await expect
      .poll(async () => (await config()).space)
      .toEqual({ "icon-stroke": "1.25px" })
    expect((await config()).css).toContain("--icon-stroke: 1.25px;")

    await page.getByRole("button", { name: "Reset Icon line width" }).click()
    await expect(icon).toHaveCSS("stroke-width", "2px")
    await expect.poll(async () => (await config()).space).toBeUndefined()
  })
})
