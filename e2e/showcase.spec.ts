import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

// Every component has one story file; the side panel must list them all.
const components = readdirSync(
  resolve(process.cwd(), "apps/storybook/src/stories")
)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => file.replace(".stories.tsx", ""))
  .sort()

// Utility wrappers the side panel leaves out (HIDDEN in the registry).
const hidden = ["direction", "portal-container", "theme-boundary"]

test.describe("Showcase", () => {
  test("Nova renders in Geist and loads no Inter", async ({ page }) => {
    const tracked = trackErrors(page)
    const files: string[] = []
    page.on("response", (response) => {
      if (/\.woff2/.test(response.url()))
        files.push(response.url().split("/").pop()!)
    })
    await page.goto(showcase)
    await expect(page.getByTestId("overview-grid")).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(
      await page.evaluate(() => getComputedStyle(document.body).fontFamily)
    ).toContain("Geist Variable")
    expect(files.some((file) => file.startsWith("geist-"))).toBe(true)
    expect(files.filter((file) => /inter/i.test(file))).toEqual([])
    expect(
      await page.evaluate(
        () =>
          [...document.fonts].filter(
            (face) => face.family.includes("Inter") && face.status === "loaded"
          ).length
      )
    ).toBe(0)
    tracked.expectNone()
  })

  test("opens on the overview grid", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(showcase)
    await expect(page.getByTestId("overview-grid")).toBeVisible()
    await expect(
      page.getByTestId("overview-grid").getByRole("region").first()
    ).toBeVisible()
    tracked.expectNone()
  })

  test("the top bar is on both pages, the same in light and dark", async ({
    page,
  }) => {
    const version = JSON.parse(
      readFileSync(resolve(process.cwd(), "packages/ui/package.json"), "utf8")
    ).version
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.emulateMedia({ colorScheme: "light" })
    for (const route of ["", "#/button"]) {
      await page.goto("about:blank")
      await page.goto(showcase + route)
      const bar = page.getByTestId("top-bar")
      await expect(bar.getByRole("link", { name: "Glaze" })).toBeVisible()
      for (const [next, className] of [
        ["Switch to dark mode", ""],
        ["Switch to light mode", "dark"],
      ]) {
        await expect(page.locator("html")).toHaveClass(className)
        await expect(bar).toHaveCSS("background-color", "rgb(55, 2, 119)")
        await expect(bar).toHaveCSS("height", "80px")
        const customize = bar.getByRole("link", { name: "Customize" })
        await expect(customize).toHaveCSS(
          "background-color",
          "rgb(254, 108, 203)"
        )
        await expect(customize).toHaveAttribute(
          "href",
          new RegExp(`localhost:${ports.studio}`)
        )
        for (const button of await bar.locator("button:visible").all())
          expect((await button.boundingBox())!.height).toBe(40)
        await bar.getByRole("button", { name: next }).click()
      }

      await bar.getByRole("button", { name: "About Glaze" }).click()
      const about = page.locator("[data-slot=popover-content]")
      await expect(about.getByText(`Glaze ${version}`)).toBeVisible()
      await expect(about.getByRole("link", { name: "GitHub" })).toHaveAttribute(
        "href",
        "https://github.com/amit-kap/glaze"
      )
      await expect(about.getByText("React 19")).toBeVisible()
      await expect(about.getByText("Tailwind 4")).toBeVisible()
      await about
        .getByRole("button", { name: "Copy the install command" })
        .click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        "npx @amit-kap/glaze init"
      )
    }
  })

  test("the side panel lists every component but the utilities", async ({
    page,
  }) => {
    await page.goto(showcase)
    // Sections start closed; open each one.
    const sections = page.getByTestId("nav-section")
    for (let i = 0; i < (await sections.count()); i++) {
      await sections.nth(i).click()
    }
    const items = page
      .getByTestId("component-nav")
      .locator('[data-testid="nav-item"][data-component]')
    await expect(items).toHaveCount(components.length - hidden.length)
    const listed = await items.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-component")).sort()
    )
    expect(listed).toEqual(components.filter((c) => !hidden.includes(c)))
  })

  test("clicking a component shows each variant in its own card", async ({
    page,
  }) => {
    await page.goto(showcase)
    await page.getByTestId("nav-section").filter({ hasText: "Actions" }).click()
    await page
      .locator('[data-testid="nav-item"][data-component="button"]')
      .click()
    await expect(page).toHaveURL(/#\/button$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Button")
    const cards = page.getByTestId("variant-grid").getByTestId("variant-card")
    await expect(cards.first()).toBeVisible()
    expect(await cards.count()).toBeGreaterThan(3)
    const names = await cards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-story"))
    )
    expect(new Set(names).size).toBe(names.length)
    // The cards hold the real component.
    await expect(cards.first().getByRole("button").first()).toBeVisible()
    await expect(
      page.locator('[data-testid="nav-item"][data-component="button"]')
    ).toHaveAttribute("aria-current", "page")
  })

  test("deep links and back/forward work", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog`)
    await expect(page.getByTestId("variant-card").first()).toBeVisible()
    // Nothing opens by itself and covers the page.
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    await page
      .getByTestId("nav-section")
      .filter({ hasText: "Feedback" })
      .click()
    await page
      .locator('[data-testid="nav-item"][data-component="badge"]')
      .click()
    await expect(page).toHaveURL(/#\/badge$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Badge")
    await page.goBack()
    await expect(page).toHaveURL(/#\/alert-dialog$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Alert Dialog"
    )
  })

  test("a variant's trigger still opens its dialog", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog`)
    await page
      .getByTestId("variant-card")
      .first()
      .getByRole("button")
      .first()
      .click()
    await expect(page.getByRole("alertdialog")).toBeVisible()
  })

  test("the filter narrows the list", async ({ page }) => {
    await page.goto(showcase)
    await page.getByLabel("Filter components").fill("butt")
    const items = page.locator('[data-testid="nav-item"][data-component]')
    await expect(items).toHaveCount(3)
    expect(
      await items.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("data-component"))
      )
    ).toEqual(["button", "button-group", "reveal-button"])
  })

  // The whole library: every component renders its variants without an error.
  for (const component of components) {
    test(`renders ${component}`, async ({ page }) => {
      const pageErrors: string[] = []
      page.on("pageerror", (error) => pageErrors.push(error.message))
      await page.goto(`${showcase}#/${component}`)
      await expect(page.getByTestId("variant-card").first()).toBeVisible()
      await expect(page.getByTestId("variant-error")).toHaveCount(0)
      expect(pageErrors, pageErrors.join("\n")).toEqual([])
    })
  }
})
