import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`
const studio = `http://localhost:${ports.studio}/`

const nova = ["oklch(0.52 0.13 150)", "oklch(0.68 0.27 340)"]
const clear = "rgba(0, 0, 0, 0)"

const setRoot = (page: Page, mode: "light" | "dark", theme?: string) =>
  page.evaluate(
    ({ mode, theme }) => {
      const root = document.documentElement
      root.classList.toggle("dark", mode === "dark")
      root.classList.toggle("light", mode === "light")
      if (theme) root.dataset.theme = theme
    },
    { mode, theme }
  )

/** `bg-mark-1` and `bg-mark-2` as computed under wrappers made of these attributes. */
const fills = (page: Page, ...wrappers: Record<string, string>[]) =>
  page.evaluate((wrappers) => {
    let parent: HTMLElement = document.body
    let outer: HTMLElement | undefined
    for (const attributes of wrappers) {
      const node = parent.appendChild(document.createElement("div"))
      for (const [name, value] of Object.entries(attributes))
        node.setAttribute(name, value)
      outer ??= node
      parent = node
    }
    const colors = ["bg-mark-1", "bg-mark-2"].map((name) => {
      const probe = parent.appendChild(document.createElement("i"))
      probe.className = name
      const color = getComputedStyle(probe).backgroundColor
      probe.remove()
      return color
    })
    outer?.remove()
    return colors
  }, wrappers)

test.describe("Mark colors", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${showcase}#/colors`)
    await expect(page.locator('[data-swatch="mark-1"]')).toBeVisible()
  })

  test("are the same in light and dark, and in a section of either", async ({
    page,
  }) => {
    for (const mode of ["light", "dark"] as const) {
      await setRoot(page, mode)
      for (const [index, color] of nova.entries())
        await expect(
          page.locator(`[data-swatch="mark-${index + 1}"]`)
        ).toHaveCSS("background-color", color)
      for (const section of ["light", "dark"])
        expect(await fills(page, { class: section })).toEqual(nova)
    }
  })

  // The boundary keeps every token out, these two included.
  test("need a theme again inside a ThemeBoundary", async ({ page }) => {
    await page.evaluate(async () => {
      const path = "/@id/@amit-kap/glaze/components/theme-boundary"
      const { syncThemeBoundary } = await import(path)
      syncThemeBoundary()
    })
    const boundary = { "data-slot": "theme-boundary" }
    for (const mode of ["light", "dark"] as const) {
      await setRoot(page, mode)
      expect(await fills(page, boundary)).toEqual([clear, clear])
      expect(await fills(page, boundary, { "data-theme": "nova" })).toEqual(
        nova
      )
    }
  })

  test("take the colour a theme sets", async ({ page }) => {
    // the selectors a generated theme file has
    await page.addStyleTag({
      content: `
        [data-theme="acme"], [data-theme="acme"] .light,
        [data-theme="acme"].dark, [data-theme="acme"] .dark { --mark-1: rgb(1, 2, 3); }`,
    })
    for (const mode of ["light", "dark"] as const) {
      await setRoot(page, mode, "acme")
      const set = ["rgb(1, 2, 3)", nova[1]]
      expect(await fills(page)).toEqual(set)
      expect(await fills(page, { class: "dark" })).toEqual(set)
    }
  })

  test("Studio edits them with the other colours, and exports them", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await page.getByRole("button", { name: "Advanced", exact: true }).click()
    await page
      .getByRole("navigation", { name: "Tools" })
      .getByRole("button", { name: "Colors" })
      .click()
    await page.getByRole("button", { name: "Marks", exact: true }).click()
    await page.getByRole("button", { name: /^Mark 1/ }).click()
    await page.getByRole("combobox", { name: "Colour format" }).first().click()
    await page.getByRole("option", { name: "HEX" }).click()
    const hex = page.getByRole("textbox", { name: "Hex" })
    await hex.fill("#ff0000")
    await hex.press("Enter")

    await expect
      .poll(() =>
        page.evaluate(async () => {
          const { themeConfig } = await import("/src/export.ts")
          const draft = JSON.parse(
            localStorage.getItem("glaze-studio-draft-v1")!
          )
          return Object.keys(themeConfig(draft, "t").color?.light ?? {})
        })
      )
      .toEqual(["mark-1"])
  })
})
