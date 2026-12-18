import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

import { SECTIONS } from "../apps/showcase/src/variants/sections"

import storyGroups from "../apps/storybook/src/story-groups.json" with { type: "json" }
import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

// Every component has one story file, and so a page.
const components = readdirSync(
  resolve(process.cwd(), "apps/storybook/src/stories")
)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => file.replace(".stories.tsx", ""))
  .sort()

// Pages that open by direct link only (docs/showcase.md).
const unlisted = [
  "density",
  "direction",
  "portal-container",
  "surface-levels",
  "theme-boundary",
  "typeset",
]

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

  test("the arrows go through every component in the grid's order", async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.goto(showcase)
    const grid = await page
      .locator("[data-cell]")
      .evaluateAll((cells) =>
        cells.map((cell) => cell.getAttribute("data-cell"))
      )
    expect([...grid].sort()).toEqual(
      components.filter((id) => !unlisted.includes(id))
    )
    expect(grid).toHaveLength(72)

    await page.goto(`${showcase}#/${grid[0]}`)
    const title = page.getByRole("heading", { level: 1 })
    const seen: string[] = []
    for (const id of [...grid.slice(1), grid[0]]) {
      const next = page.getByRole("link", { name: /^Next: / })
      const name = (await next.getAttribute("aria-label"))!.slice(6)
      await next.click()
      await expect(page).toHaveURL(`${showcase}#/${id}`)
      await expect(title).toHaveText(name)
      seen.push(name)
    }
    expect(new Set(seen).size).toBe(72)
    // And back round the start, by keyboard.
    await page.getByRole("link", { name: /^Previous: / }).press("Enter")
    await expect(page).toHaveURL(`${showcase}#/${grid.at(-1)}`)
  })

  test("a page that is not in the grid has no arrows", async ({ page }) => {
    for (const id of unlisted) {
      await page.goto(`${showcase}#/${id}`)
      await expect(page.getByTestId("story-example").first()).toBeVisible()
      await expect(page.getByRole("link", { name: /^Next: / })).toHaveCount(0)
    }
  })

  test("a component page is one centred column, with its stories in groups", async ({
    page,
  }) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(showcase)
    await page.locator("[data-cell=button] > a").click()
    await expect(page).toHaveURL(/#\/button$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Button")
    await expect(page.locator("[data-testid=story-group] > h2")).toHaveText([
      "Variants",
      "Sizes",
      "States",
      "Compositions",
    ])
    for (const group of await page.getByTestId("story-group").all())
      expect(await group.boundingBox()).toMatchObject({ x: 300, width: 840 })

    const examples = page.getByTestId("story-example")
    const names = await examples.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-story"))
    )
    expect([...names].sort()).toEqual(
      Object.values(storyGroups.button).flat().sort()
    )
    // The examples hold the real component.
    await expect(examples.first().getByRole("button").first()).toBeVisible()

    await page.getByRole("button", { name: "Copy the import" }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'import { Button } from "@amit-kap/glaze/components/button"'
    )

    // A group with no stories is left out.
    await page.goto(`${showcase}#/pagination`)
    await expect(page.locator("[data-testid=story-group] > h2")).toHaveText([
      "Variants",
    ])

    await page.getByRole("link", { name: "All components" }).click()
    await expect(page.getByTestId("overview-grid")).toBeVisible()
  })

  test("deep links and back/forward work", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog`)
    await expect(page.getByTestId("story-example").first()).toBeVisible()
    // Nothing opens by itself and covers the page.
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    await page.getByRole("link", { name: "All components" }).click()
    await page.locator("[data-cell=badge] > a").click()
    await expect(page).toHaveURL(/#\/badge$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Badge")
    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/#\/alert-dialog$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Alert Dialog"
    )
  })

  test("a variant's trigger still opens its dialog", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog`)
    await page
      .getByTestId("story-example")
      .first()
      .getByRole("button")
      .first()
      .click()
    await expect(page.getByRole("alertdialog")).toBeVisible()
  })

  // The whole library: every component renders its variants without an error.
  for (const component of components) {
    test(`renders ${component}`, async ({ page }) => {
      const pageErrors: string[] = []
      page.on("pageerror", (error) => pageErrors.push(error.message))
      await page.goto(`${showcase}#/${component}`)
      await expect(page.getByTestId("story-example").first()).toBeVisible()
      await expect(page.getByTestId("variant-error")).toHaveCount(0)
      // Every story is there, under its group.
      const groups = Object.entries(
        storyGroups[component as keyof typeof storyGroups]
      )
      await expect(page.locator("[data-testid=story-group] > h2")).toHaveText(
        groups.map(([title]) => title)
      )
      await expect(page.getByTestId("story-example")).toHaveCount(
        groups.flatMap(([, stories]) => stories).length
      )
      // The import line names what the component really exports.
      const line = page.getByTestId("import-line").locator("pre")
      if (await line.count()) {
        const names = (await line.innerText()).match(/\{ (.*) \}/)![1]
        const source = readFileSync(
          resolve(process.cwd(), `packages/ui/src/components/${component}.tsx`),
          "utf8"
        )
        for (const name of names.split(", "))
          expect(source).toMatch(new RegExp(`export[^]*\\b${name}\\b`))
      }
      expect(pageErrors, pageErrors.join("\n")).toEqual([])
    })
  }
})
