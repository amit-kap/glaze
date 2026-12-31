import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { expect, test } from "@playwright/test"

import { SECTIONS } from "../apps/showcase/src/variants/sections"

import storyGroups from "../apps/storybook/src/story-groups.json" with { type: "json" }
import { ports } from "../playwright.config"
import { storiesRoute, trackErrors } from "./helpers"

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

// The groups a component page shows; the rest is only in Storybook.
const shown = (component: string) => {
  const { Storybook: _, ...groups } = storyGroups[
    component as keyof typeof storyGroups
  ] as Record<string, string[]>
  return groups
}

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
    expect(grid).toHaveLength(73)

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
    expect(new Set(seen).size).toBe(73)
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
    await page.locator("[data-cell=badge] > a").click()
    await expect(page).toHaveURL(/#\/badge$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Badge")
    // Badge is a playground; its stories are on the dev server.
    await page.goto(`${showcase}#/badge/stories`)
    await expect(page.locator("[data-testid=story-group] > h2")).toHaveText([
      "Variants",
      "Sizes",
      "States",
      "Compositions",
    ])
    for (const group of await page.getByTestId("story-group").all())
      expect(await group.boundingBox()).toMatchObject({ x: 400, width: 896 })

    const examples = page.getByTestId("story-example")
    const names = await examples.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-story"))
    )
    expect([...names].sort()).toEqual(
      Object.values(shown("badge")).flat().sort()
    )
    // The examples hold the real component.
    await expect(
      examples.first().locator("[data-slot=badge]").first()
    ).toBeVisible()

    await page.getByRole("button", { name: "Copy the import" }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'import { Badge } from "@amit-kap/glaze/components/badge"'
    )

    // A group with no stories is left out.
    await page.goto(`${showcase}#/pagination/stories`)
    await expect(page.locator("[data-testid=story-group] > h2")).toHaveText([
      "Variants",
    ])

    await page.getByRole("link", { name: "Showcase", exact: true }).click()
    await expect(page.getByTestId("overview-grid")).toBeVisible()
  })

  test("the side panel is a tree that opens each component's page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(showcase)
    const panel = page.getByRole("navigation", { name: "Sections" })
    const current = panel.locator("[aria-current=page]")
    const titles = await page
      .locator("[data-section]")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("data-section")!)
      )
    expect(titles).toHaveLength(9)
    // Every section starts closed, under the top pages, from A to Z.
    await expect(panel.getByRole("button")).toHaveText(titles.sort())
    await expect(panel.getByRole("link")).toHaveText([
      "Introduction",
      "Showcase",
      "Colors",
      "Guardrails",
      "Typography",
    ])
    await expect(current).toHaveText("Showcase")

    const inputs = panel.getByRole("button", { name: "Inputs" })
    await inputs.click()
    const names = panel.locator("a[href]").filter({ visible: true })
    await expect(names).toHaveCount(5 + 15)
    const listed = (await names.allTextContents()).slice(5)
    expect(listed).toEqual([...listed].sort())
    await inputs.click()

    const overlays = panel.getByRole("button", { name: "Overlays" })
    await overlays.click()
    await expect(overlays).toHaveAttribute("aria-expanded", "true")
    await panel.getByRole("link", { name: "Dialog", exact: true }).click()
    await expect(page).toHaveURL(`${showcase}#/dialog`)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dialog")
    await expect(current).toHaveText("Dialog")

    await panel.getByRole("link", { name: "Showcase" }).click()
    await expect(page.getByTestId("overview-grid")).toBeVisible()
    await expect(current).toHaveText("Showcase")

    // A page opened by address opens its section.
    await page.goto("about:blank")
    await page.goto(`${showcase}#/badge`)
    await expect(current).toHaveText("Badge")
    await expect(
      panel.getByRole("button", { name: "Feedback" })
    ).toHaveAttribute("aria-expanded", "true")
  })

  test("the foundation pages open from the side panel", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(showcase)
    const panel = page.getByRole("navigation", { name: "Sections" })
    for (const name of ["Introduction", "Colors", "Guardrails", "Typography"]) {
      await panel.getByRole("link", { name }).click()
      await expect(page).toHaveURL(`${showcase}#/${name.toLowerCase()}`)
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name)
      await expect(panel.locator("[aria-current=page]")).toHaveText(name)
    }
    // Every swatch is filled by a real token.
    await panel.getByRole("link", { name: "Colors" }).click()
    const fills = await page
      .locator("[data-swatch]")
      .evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).backgroundColor)
      )
    expect(fills).not.toContain("rgba(0, 0, 0, 0)")
    tracked.expectNone()
  })

  for (const [id, regions] of [
    [
      "colors",
      [
        "Surfaces",
        "Fills",
        "Text",
        "Lines",
        "Status",
        "Charts",
        "Marks",
        "Contrast",
      ],
    ],
    ["typography", ["Families", "Scale", "Weights", "In use"]],
    [
      "guardrails",
      [
        "Type",
        "Color",
        "Accessibility",
        "Navigation",
        "Forms and dialogs",
        "Spacing",
        "Layout and surfaces",
        "Motion",
        "Loading and speed",
        "Components",
      ],
    ],
  ] as const) {
    test(`the ${id} page has its sections, no playground and no sideways scroll`, async ({
      page,
    }) => {
      const tracked = trackErrors(page)
      await page.goto(`${showcase}#/${id}`)
      const sections = page.locator("main section[aria-label]")
      await expect(sections).toHaveCount(regions.length)
      for (const [index, name] of regions.entries())
        await expect(sections.nth(index)).toHaveAccessibleName(name)
      await expect(page.getByTestId("playground")).toHaveCount(0)

      await page.setViewportSize({ width: 375, height: 800 })
      await expect
        .poll(() =>
          page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        )
        .toBeLessThanOrEqual(0)
      tracked.expectNone()
    })
  }

  test("every guardrail has both sides of its example, and a pill shows one group", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/guardrails`)
    const rules = page.locator("[data-rule]")
    const total = await rules.count()
    expect(total).toBeGreaterThan(50)
    for (const side of ["Don't", "Do"]) {
      const frames = rules.getByRole("group", { name: side, exact: true })
      await expect(frames).toHaveCount(total)
      // The bar, then the example: neither is empty.
      const empty = await frames.evaluateAll(
        (nodes) => nodes.filter((n) => !n.children[1]?.childNodes.length).length
      )
      expect(empty).toBe(0)
    }

    // A pill shows its group only, also when opened by address.
    const pills = page.getByRole("group", { name: "Show rules for" })
    const picked = pills.locator("[aria-pressed=true]")
    const shown = page.locator("main section[aria-label]")
    await expect(picked).toContainText("All")
    await pills.getByRole("button", { name: "Motion" }).click()
    await expect(page).toHaveURL(`${showcase}#/guardrails/motion`)
    await expect(picked).toContainText("Motion")
    await expect(shown).toHaveCount(1)
    await expect(shown).toHaveAccessibleName("Motion")
    await page.reload()
    await expect(shown).toHaveAccessibleName("Motion")
    await pills.getByRole("button", { name: "All" }).click()
    await expect(rules).toHaveCount(total)
    tracked.expectNone()
  })

  test("a color tile shows light and dark in both modes, and copies its token", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto(`${showcase}#/colors`)
    for (const [mode, className] of [
      ["light", ""],
      ["dark", "dark"],
    ] as const) {
      await page.emulateMedia({ colorScheme: mode })
      await expect(page.locator("html")).toHaveClass(className)
      await expect(page.locator('[data-swatch="background"]')).toHaveCSS(
        "background-color",
        "oklch(1 0 0)"
      )
      await expect(page.locator('[data-swatch-dark="background"]')).toHaveCSS(
        "background-color",
        "oklch(0.145 0 0)"
      )
    }

    const copy = page.getByRole("button", {
      name: "Copy --primary",
      exact: true,
    })
    await copy.click()
    await expect(
      page.getByRole("button", { name: "Copied --primary", exact: true })
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "--primary"
    )
    // The name goes back.
    await expect(copy).toBeVisible()
    tracked.expectNone()
  })

  test("the contrast tables give a level for every pair", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/colors`)
    for (const name of ["Light", "Dark"]) {
      const cells = page.getByRole("table", { name }).locator("tbody td")
      await expect(cells.first()).toBeVisible()
      for (const text of await cells.allTextContents())
        expect(text).toMatch(/\d+\.\d{2}.*(AAA|AA Large|AA|Fail)/)
    }
    tracked.expectNone()
  })

  test("the type scale shows the sizes read from the page", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/typography`)
    // the innermost part that holds both: the row of this size alone
    const row = page
      .getByRole("region", { name: "Scale" })
      .locator("*")
      .filter({ has: page.getByText("text-display", { exact: true }) })
      .filter({ has: page.getByText("24 / 32", { exact: true }) })
      .last()
    await expect(row).toBeVisible()
    await expect(row).not.toContainText("text-heading")
    tracked.expectNone()
  })

  test("in right-to-left the side panel sits beside the content, not on it", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    // the grid, a component page and a foundation page
    for (const route of ["#/", "#/chart", "#/button", "#/introduction"]) {
      // wide, and the narrowest window that keeps the panel on screen
      for (const width of [1440, 768]) {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(`${showcase}${route}`)
        const panel = page.locator("[data-slot=sidebar-container]")
        const content = page.locator("[data-slot=sidebar] + div")
        // the panel's distance from the content: negative when it covers it
        const gap = async (dir: "ltr" | "rtl") => {
          const a = (await panel.boundingBox())!
          const b = (await content.boundingBox())!
          return dir === "ltr" ? b.x - (a.x + a.width) : a.x - (b.x + b.width)
        }
        for (const dir of ["rtl", "ltr"] as const) {
          await page.evaluate((d) => (document.documentElement.dir = d), dir)
          // polled: the panel slides to its side
          await expect
            .poll(() => gap(dir), `${route} at ${width}, ${dir}`)
            .toBeGreaterThanOrEqual(0)
          await expect
            .poll(
              () =>
                page.evaluate(
                  () => document.documentElement.scrollWidth - innerWidth
                ),
              `${route} at ${width}, ${dir}: sideways scroll`
            )
            .toBeLessThanOrEqual(0)
        }
      }
    }
    // on a phone the sheet comes from the same side
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(showcase)
    await page.evaluate(() => (document.documentElement.dir = "rtl"))
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
    const sheet = page.locator("[data-slot=sidebar][data-mobile=true]")
    await expect
      .poll(async () => {
        const box = (await sheet.boundingBox())!
        return Math.round(box.x + box.width)
      })
      .toBe(375)
    tracked.expectNone()
  })

  test("a reload shows the page without a loading placeholder", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.addInitScript(() =>
      new MutationObserver(() => {
        if (document.querySelector("[data-testid=page-loading]"))
          document.documentElement.dataset.placeholder = "shown"
      }).observe(document, { childList: true, subtree: true })
    )
    for (const [id, content] of [
      ["button", page.getByTestId("playground")],
      ["chart", page.getByTestId("story-group").first()],
      ["colors", page.getByRole("region", { name: "Surfaces" })],
      ["typography", page.getByRole("region", { name: "Scale" })],
    ] as const) {
      // A first visit, so the dev server has compiled what the reload asks for.
      await page.goto(`${showcase}#/${id}`)
      await expect(content).toBeVisible()
      await page.reload()
      await expect(content).toBeVisible()
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-placeholder",
        "shown"
      )
    }
    tracked.expectNone()
  })

  test("a first click to a page shows no loading placeholder", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const playground = page.getByTestId("playground")
    const surfaces = page.getByRole("region", { name: "Surfaces" })
    // A first visit to each, so the dev server has compiled what a click asks.
    for (const [id, content] of [
      ["button", playground],
      ["button-group", playground],
      ["colors", surfaces],
    ] as const) {
      await page.goto(`${showcase}#/${id}`)
      await expect(content).toBeVisible()
    }
    // A new document: the clicks below are its first to these pages.
    await page.goto("about:blank")
    await page.addInitScript(() =>
      new MutationObserver(() => {
        if (document.querySelector("[data-testid=page-loading]"))
          document.documentElement.dataset.placeholder = "shown"
      }).observe(document, { childList: true, subtree: true })
    )
    await page.goto(showcase)
    const heading = page.getByRole("heading", { level: 1 })
    for (const [link, title, content] of [
      [
        page.getByRole("link", { name: "Button", exact: true }),
        "Button",
        playground,
      ],
      [
        page.getByRole("link", { name: "Next: Button Group" }),
        "Button Group",
        playground,
      ],
      [
        page.getByRole("link", { name: "Colors", exact: true }),
        "Colors",
        surfaces,
      ],
    ] as const) {
      await link.first().click()
      await expect(heading).toHaveText(title)
      await expect(content).toBeVisible()
    }
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-placeholder",
      "shown"
    )
    tracked.expectNone()
  })

  test("the side panel does not scroll sideways", async ({ page }) => {
    await page.goto(`${showcase}#/button`)
    const panel = page.locator("[data-slot=sidebar-content]")
    const closed = panel.locator("button[aria-expanded=false]")
    while (await closed.count()) await closed.first().click()
    await expect
      .poll(() => panel.evaluate((node) => node.scrollWidth - node.clientWidth))
      .toBe(0)
  })

  test("on phones the side panel is a sheet that closes on a choice", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(showcase)
    const panel = page.getByRole("navigation", { name: "Sections" })
    await expect(panel).toBeHidden()
    await page
      .getByTestId("top-bar")
      .getByRole("button", { name: "Toggle Sidebar" })
      .click()
    await panel.getByRole("button", { name: "Overlays" }).click()
    await panel.getByRole("link", { name: "Dialog", exact: true }).click()
    await expect(panel).toBeHidden()
    await expect(page).toHaveURL(`${showcase}#/dialog`)
  })

  for (const [name, route] of [
    ["the grid", ""],
    ["a component page", "#/badge"],
  ]) {
    test(`search on ${name} works by keyboard alone`, async ({ page }) => {
      await page.goto(showcase + route)
      const field = page.getByRole("combobox", { name: "Search components" })
      const options = page.locator("search").getByRole("option")
      const current = page.locator("search [role=option][aria-selected=true]")
      await expect(field).toBeVisible()
      await page.keyboard.press("/")
      await expect(field).toBeFocused()
      await expect(field).toHaveValue("")
      await expect(options).toHaveCount(0)

      await page.keyboard.type("but")
      const names = [
        "Button",
        "Button Group",
        "Reveal Button",
        // Under "Similar", in the same list.
        "Toggle",
        "Toggle Group",
        "Segmented Control",
      ]
      await expect(options).toHaveText(names.map((n) => `${n}Actions`))
      await expect(
        page.getByRole("group", { name: "Similar" }).getByRole("option")
      ).toHaveText(names.slice(3).map((n) => `${n}Actions`))
      await expect(current).toHaveText("ButtonActions")
      await expect(field).toHaveAttribute(
        "aria-activedescendant",
        (await current.getAttribute("id"))!
      )
      await page.keyboard.press("ArrowUp")
      await expect(current).toHaveText("Segmented ControlActions")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("ArrowDown")
      await expect(current).toHaveText("Button GroupActions")

      await page.keyboard.press("Escape")
      await expect(options).toHaveCount(0)

      await page.keyboard.type("modal")
      await expect(options).toHaveText([
        "DialogOverlays",
        "Alert DialogOverlays",
        "DrawerOverlays",
        "PopoverOverlays",
      ])
      await page.keyboard.press("Enter")
      await expect(page).toHaveURL(`${showcase}#/dialog`)
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dialog")
      await expect(options).toHaveCount(0)
      // The field let go, so a slash starts the next search.
      await page.keyboard.press("/")
      await expect(field).toBeFocused()
      await expect(field).toHaveValue("")
    })
  }

  test("search finds other names, says when nothing fits, and opens by click", async ({
    page,
  }) => {
    await page.goto(showcase)
    const field = page.getByRole("combobox", { name: "Search components" })
    const names = async (typed: string) => {
      await field.fill(typed)
      return page
        .locator("search")
        .locator("[role=listbox] > [role=option]")
        .evaluateAll((nodes) => nodes.map((n) => n.firstChild!.textContent))
    }
    expect(await names("dropdown")).toEqual(["Dropdown Menu", "Select"])
    expect(await names("snackbar")).toEqual(["Toast"])
    expect(await names("snac")).toEqual(["Toast"])
    expect(await names("radiogroup")).toEqual(["Radio Group"])
    // Pages that are not in the grid are not found.
    for (const id of unlisted)
      expect(await names(id.replace("-", " "))).not.toContain(
        id.replace(
          /(^|-)(\w)/g,
          (_, dash, l) => (dash ? " " : "") + l.toUpperCase()
        )
      )
    // Four matches or more need no similar ones.
    expect((await names("group")).length).toBeGreaterThan(3)
    await expect(page.getByText("Similar", { exact: true })).toHaveCount(0)
    expect(await names("zzz")).toEqual([])
    await expect(page.getByText("No components found")).toBeVisible()

    await names("toggle g")
    await page
      .locator("search")
      .getByRole("option", { name: "Toggle Group" })
      .click()
    await expect(page).toHaveURL(`${showcase}#/toggle-group`)

    // A slash typed into another field stays there.
    await page.goto(`${showcase}#/textarea`)
    const other = page.getByTestId("playground-preview").getByRole("textbox")
    await other.click()
    await page.keyboard.press("/")
    await expect(other).toHaveValue("/")
  })

  test("the field and its list sit in the middle of the bar at one width", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(showcase)
    const field = page.getByRole("combobox", { name: "Search components" })
    await field.fill("e")
    expect(
      await page.locator("search > div").evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x, width } = node.getBoundingClientRect()
          return { x, width }
        })
      )
    ).toEqual([
      { x: 480, width: 480 },
      { x: 480, width: 480 },
    ])
    // A long list scrolls inside the window.
    await page.setViewportSize({ width: 1440, height: 400 })
    await page.keyboard.press("ArrowUp")
    await expect(
      page.locator("search [role=option][aria-selected=true]")
    ).toBeInViewport({ ratio: 1 })
  })

  test("deep links and back/forward work", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog/stories`)
    await expect(page.getByTestId("story-example").first()).toBeVisible()
    // Nothing opens by itself and covers the page.
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    await page.getByRole("link", { name: "Showcase", exact: true }).click()
    await page.locator("[data-cell=badge] > a").click()
    await expect(page).toHaveURL(/#\/badge$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Badge")
    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/#\/alert-dialog\/stories$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Alert Dialog"
    )
  })

  test("a variant's trigger still opens its dialog", async ({ page }) => {
    await page.goto(`${showcase}#/alert-dialog/stories`)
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
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`${showcase}#/${storiesRoute(component)}`)
      await expect(page.getByTestId("story-example").first()).toBeVisible()
      await expect(page.getByTestId("variant-error")).toHaveCount(0)
      // Every story is there, under its group.
      const groups = Object.entries(shown(component))
      await expect(page.locator("[data-testid=story-group] > h2")).toHaveText(
        groups.map(([title]) => title)
      )
      await expect(page.getByTestId("story-example")).toHaveCount(
        groups.flatMap(([, stories]) => stories).length
      )
      // Each section has one column or two equal ones, every example says what
      // it shows, and none is wider than its frame.
      for (const group of await page.getByTestId("story-group").all()) {
        const section = await group.evaluate((node) => {
          const grid = node.querySelector<HTMLElement>("[data-columns]")!
          const cards = [...grid.children].map((card) => {
            const body = card.querySelector("[data-testid=story-body]")!
            return {
              width: Math.round(card.getBoundingClientRect().width),
              label: card.querySelector("[data-testid=story-label]")!
                .textContent,
              overflow: body.scrollWidth - body.clientWidth,
            }
          })
          return { columns: Number(grid.dataset.columns), cards }
        })
        for (const card of section.cards) {
          expect(card.width).toBe(section.columns === 2 ? 436 : 896)
          expect(card.label).not.toBe("")
          expect(card.overflow, card.label!).toBeLessThanOrEqual(0)
        }
      }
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
