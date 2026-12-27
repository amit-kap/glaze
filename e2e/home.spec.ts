import { expect, test } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const home = `http://localhost:${ports.web}/`

test.describe("Glaze home page", () => {
  test("describes Glaze and shows the install command", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(home)
    await expect(page).toHaveTitle(/Glaze/)
    await expect(page.getByTestId("home-hero")).toBeVisible()
    await expect(
      page.getByTestId("home-hero").getByRole("heading", { level: 1 })
    ).toBeVisible()
    await expect(
      page.getByTestId("home-hero").getByTestId("install-command")
    ).toContainText("npx @amit-kap/glaze init")
    tracked.expectNone()
  })

  test("links to the showcase and to Studio", async ({ page }) => {
    await page.goto(home)
    await expect(page.getByTestId("link-studio")).toHaveAttribute(
      "href",
      new RegExp(`localhost:${ports.studio}`)
    )
    await expect(page.getByTestId("link-showcase")).toHaveAttribute(
      "href",
      new RegExp(`localhost:${ports.showcase}`)
    )
  })

  test("the showcase link opens the showcase", async ({ page }) => {
    await page.goto(home)
    const opened = page.waitForEvent("popup")
    await page.getByTestId("link-showcase").click()
    await expect((await opened).getByTestId("overview-grid")).toBeVisible()
  })

  test("the Studio link opens Studio", async ({ page }) => {
    await page.goto(home)
    const opened = page.waitForEvent("popup")
    await page.getByTestId("link-studio").click()
    await expect((await opened).getByTestId("studio-home")).toBeVisible()
  })

  test("picking a flavour re-themes the page", async ({ page }) => {
    await page.goto(home)
    const root = page.locator("html")
    await expect(root).toHaveAttribute("data-theme", "glaze")
    await page.getByTestId("flavour-volt").click()
    await expect(root).toHaveAttribute("data-theme", "volt")
    await expect(page.getByTestId("flavour-volt")).toHaveAttribute(
      "aria-pressed",
      "true"
    )
  })

  test("each component name links to its showcase page", async ({ page }) => {
    await page.goto(home)
    await expect(
      page.getByRole("link", { name: "Switch", exact: true })
    ).toHaveAttribute(
      "href",
      new RegExp(`localhost:${ports.showcase}/#/switch$`)
    )
  })

  test("copies the install command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto(home)
    await page
      .getByTestId("home-hero")
      .getByRole("button", { name: "Copy install command" })
      .click()
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe("npx @amit-kap/glaze init")
  })

  test("draws every scene without the test page's controls", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(home)
    await expect(page.getByTestId("home-hero").locator("canvas")).toBeVisible()
    for (const name of ["Themes", "Components", "Glaze Studio"]) {
      const section = page.getByRole("region", { name, exact: true })
      await section.scrollIntoViewIfNeeded()
      await expect(section.locator("canvas").first()).toBeAttached()
    }
    await expect(page.getByRole("button", { name: "Arrange" })).toHaveCount(0)
    tracked.expectNone()
  })

  test("a phone shows the whole desktop layout, scaled down", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    })
    const page = await context.newPage()
    await page.goto(home)
    await expect(page.getByTestId("home-hero")).toBeVisible()
    const sizes = await page.evaluate(() => ({
      layout: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    expect(sizes.layout).toBe(1440)
    expect(sizes.content).toBeLessThanOrEqual(1441)
    await context.close()
  })
})
