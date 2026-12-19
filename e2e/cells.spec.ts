import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { expect, test, type Page } from "@playwright/test"
import { createServer } from "vite"

import { SECTIONS } from "../apps/showcase/src/variants/sections"
import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// The grid page: every component's small demo (apps/showcase/src/cells).
const url = `http://localhost:${ports.showcase}/`

/** Opens the page and fails on any error, at load or after `check`. */
async function open(page: Page) {
  const tracker = trackErrors(page)
  await page.goto(url)
  await expect(page.locator("[data-cell]").first()).toBeVisible()
  // The chart loads by itself, after the page.
  await expect(
    page.locator("[data-cell=chart] [data-slot=chart] svg").first()
  ).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  return tracker
}

test.describe("Cells", () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test("every component has one cell, in its own section", async ({ page }) => {
    await open(page)
    const sections = await page.locator("[data-section]").evaluateAll((nodes) =>
      nodes.map((node) => ({
        title: node.getAttribute("data-section"),
        ids: [...node.querySelectorAll("[data-cell]")]
          .map((cell) => cell.getAttribute("data-cell"))
          .sort(),
      }))
    )
    expect(sections).toEqual(
      SECTIONS.map(({ title, ids }) => ({
        title,
        ids: [...ids].sort(),
      }))
    )
    expect(sections.flatMap(({ ids }) => ids)).toHaveLength(72)
  })

  test("the cells fill every row of their section", async ({ page }) => {
    // Wide enough for six columns beside the side panel.
    await page.setViewportSize({ width: 1920, height: 900 })
    await open(page)
    const grids = await page.locator("[data-grid]").evaluateAll((nodes) =>
      nodes.map((grid) => {
        const area = (element: Element) => {
          const { width, height } = element.getBoundingClientRect()
          return width * height
        }
        return {
          columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
          empty:
            area(grid) -
            [...grid.children].reduce((sum, cell) => sum + area(cell), 0),
        }
      })
    )
    expect(grids).toHaveLength(SECTIONS.length)
    for (const { columns, empty } of grids) {
      expect(columns).toBe(6)
      // Columns are fractions of a pixel wide, so the sum rounds; one empty
      // cell would be over 30,000.
      expect(Math.abs(empty)).toBeLessThan(100)
    }
  })

  for (const [colorScheme, width] of [
    ["light", 1440],
    ["dark", 1440],
    ["light", 1920],
    // The narrowest six columns, then the narrowest four.
    ["light", 1800],
    ["light", 1300],
    ["light", 1280],
  ] as const) {
    test(`every demo fits its cell in ${colorScheme} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme })
      const tracker = await open(page)
      await expect(page.locator("html")).toHaveClass(
        colorScheme === "dark" ? /dark/ : /^(?!.*dark)/
      )
      const problems = await page.evaluate(() => {
        const found: string[] = []
        // Parts that are meant to scroll or slide: what they hide is their job.
        const scrollers =
          "[data-slot=message-scroller], [data-slot=scroll-area-viewport], [data-slot=carousel-content], [data-slot=code-block-text]"
        for (const preview of document.querySelectorAll("[data-preview]")) {
          const id = preview.parentElement!.dataset.cell
          const box = preview.getBoundingClientRect()
          if (!preview.childElementCount) found.push(`${id}: empty`)
          for (const element of preview.querySelectorAll<HTMLElement>("*")) {
            const inside = element.parentElement!.closest(scrollers)
            const style = getComputedStyle(element)
            const { left, right, top, bottom, width, height } =
              element.getBoundingClientRect()
            // Nothing to see: the native inputs under a control, sr-only text.
            if (width <= 1 || height <= 1 || style.opacity === "0") continue
            if (element.matches("input[type=range], input[aria-hidden]"))
              continue
            // A chart's groups include room that nothing is drawn in.
            if (element.tagName === "g") continue
            if (inside) continue
            const what = `${id}: ${element.tagName.toLowerCase()} ${element.dataset.slot ?? ""}`
            if (
              left < box.left - 0.5 ||
              right > box.right + 0.5 ||
              top < box.top - 0.5 ||
              bottom > box.bottom + 0.5
            )
              found.push(`${what} leaves the preview`)
            if (
              !element.matches(scrollers) &&
              element instanceof HTMLElement &&
              ((style.overflowX !== "visible" &&
                element.scrollWidth > element.clientWidth + 1) ||
                (style.overflowY !== "visible" &&
                  element.scrollHeight > element.clientHeight + 2))
            )
              found.push(`${what} is clipped`)
          }
        }
        return found
      })
      expect(problems).toEqual([])
      tracker.expectNone()
    })
  }

  test("the page loads quietly: no focus, scroll, popup or remote file", async ({
    page,
  }) => {
    const remote: string[] = []
    page.on("request", (request) => {
      // The visitor counter is the page's own, not a demo's.
      if (
        !/^(http:\/\/localhost|data:|blob:|https:\/\/cloud\.umami\.is)/.test(
          request.url()
        )
      )
        remote.push(request.url())
    })
    // Shorter than the page, so scrolling a demo into view would show.
    await page.setViewportSize({ width: 1440, height: 400 })
    const tracker = await open(page)
    await page.waitForLoadState("networkidle")
    expect(
      await page.evaluate(() => ({
        focused: document.activeElement?.tagName,
        scrolled: window.scrollY,
        popups: document.querySelectorAll(
          "[role=dialog], [role=alertdialog], [role=menu], [role=tooltip], [data-slot$=-content][data-side]"
        ).length,
        duplicates: [...document.querySelectorAll("[id]")]
          .map((element) => element.id)
          .filter((id, index, all) => all.indexOf(id) !== index),
      }))
    ).toEqual({ focused: "BODY", scrolled: 0, popups: 0, duplicates: [] })
    expect(remote).toEqual([])
    tracker.expectNone()
  })

  test("each cell opens its page, and back returns to the same place", async ({
    page,
  }) => {
    await open(page)
    const links = await page.locator("[data-cell]").evaluateAll((cells) =>
      cells.map((cell) => ({
        id: cell.getAttribute("data-cell"),
        href: cell.querySelector("a")!.getAttribute("href"),
        // The cell's corner is empty in every demo, so the link is on top.
        corner: (() => {
          cell.scrollIntoView({ block: "center" })
          const { left, bottom } = cell.getBoundingClientRect()
          return document
            .elementFromPoint(left + 4, bottom - 5)
            ?.closest("a")
            ?.getAttribute("href")
        })(),
      }))
    )
    for (const { id, href, corner } of links) {
      expect(href).toBe(`#/${id}`)
      expect(corner, id!).toBe(`#/${id}`)
    }

    const cell = page.locator("[data-cell=avatar]")
    await cell.scrollIntoViewIfNeeded()
    const top = await page.evaluate(() => window.scrollY)
    expect(top).toBeGreaterThan(500)
    // At rest the name is grey with no arrow; hover brings both up.
    const name = cell.getByRole("link", { name: "Avatar", exact: true })
    const arrow = name.locator("svg")
    const color = (element: Element) => getComputedStyle(element).color
    const normal = await page.locator("body").evaluate(color)
    expect(await name.evaluate(color)).not.toBe(normal)
    await expect(arrow).toHaveCSS("opacity", "0")
    await cell.hover({ position: { x: 5, y: 140 } })
    await expect(name).toHaveCSS("color", normal)
    await expect(arrow).toHaveCSS("opacity", "1")
    await cell.click({ position: { x: 5, y: 140 } })
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Avatar")
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await page.goBack()
    await expect(cell).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(top)
  })

  test("a demo's controls take the pointer, not the cell's link", async ({
    page,
  }) => {
    await open(page)
    const covered = await page.locator("[data-preview]").evaluateAll((nodes) =>
      nodes.flatMap((preview) =>
        [
          ...preview.querySelectorAll<HTMLElement>(
            "a, button, textarea, input:not([type=range], [aria-hidden]), [tabindex='0'], [role=slider], [role=separator][tabindex], [data-slot=slider-thumb]"
          ),
        ].flatMap((control) => {
          control.scrollIntoView({ block: "center", inline: "nearest" })
          const { left, top, width, height } = control.getBoundingClientRect()
          const style = getComputedStyle(control)
          if (width <= 1 || height <= 1 || style.opacity === "0") return []
          const hit = document.elementFromPoint(
            left + width / 2,
            top + height / 2
          )
          return hit && preview.contains(hit)
            ? []
            : [
                `${preview.parentElement!.dataset.cell}: ${control.outerHTML.slice(0, 80)}`,
              ]
        })
      )
    )
    expect(covered).toEqual([])
  })

  test("every section closes and opens by mouse and keyboard", async ({
    page,
  }) => {
    await open(page)
    for (const { title, ids } of SECTIONS) {
      const section = page.locator(`[data-section="${title}"]`)
      const trigger = section.getByRole("button", {
        name: `${title} ${ids.length}`,
        exact: true,
      })
      const cells = section.locator("[data-cell]")
      expect((await trigger.boundingBox())!.height).toBe(64)
      await expect(trigger).toHaveAttribute("aria-expanded", "true")
      await trigger.click()
      await expect(cells).toHaveCount(0)
      await trigger.press("Enter")
      await expect(cells).toHaveCount(ids.length)
      await trigger.press("Space")
      await expect(trigger).toHaveAttribute("aria-expanded", "false")
      await expect(cells).toHaveCount(0)
    }
    // Closed sections stay closed after a visit to a component's page.
    await page
      .locator("[data-section=Actions]")
      .getByRole("button", { name: /^Actions/ })
      .click()
    await page.locator("[data-cell=toggle] > a").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Toggle")
    await page.goBack()
    await expect(page.locator("[data-cell]")).toHaveCount(6)
  })

  for (const [width, column] of [
    [1440, { x: 280, width: 1136 }],
    [1920, { x: 320, width: 1536 }],
  ] as const) {
    test(`the grid is one column beside the side panel at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await open(page)
      expect(
        await page.locator("[data-column]").evaluate((node) => {
          const { x, width } = node.getBoundingClientRect()
          return { x, width }
        })
      ).toEqual(column)
    })
  }

  test("narrow windows never scroll sideways", async ({ page }) => {
    await open(page)
    for (const width of [1279, 900, 640, 375]) {
      await page.setViewportSize({ width, height: 800 })
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        ),
        `at ${width}px`
      ).toBeLessThanOrEqual(0)
      await expect(page.locator("[data-cell]")).toHaveCount(72)
    }
  })

  test("every control has a name", async ({ page }) => {
    await open(page)
    const tree = await page.locator("main").ariaSnapshot()
    const unnamed = tree
      .split("\n")
      .map((line) => line.trim())
      .filter((line) =>
        /^- (button|link|textbox|combobox|checkbox|switch|slider|radio|radiogroup|searchbox|spinbutton|tab|menuitem)(?=:|$)/.test(
          line
        )
      )
    expect(unnamed).toEqual([])
  })

  test("Pagination links have the link role", async ({ page }) => {
    await open(page)
    const links = page
      .locator("[data-cell=pagination]")
      .getByRole("link")
    expect(await links.count()).toBeGreaterThan(0)
  })

  test("a Command below the fold leaves the page at the top", async ({
    page,
  }) => {
    await open(page)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("the demos work", async ({ page }) => {
    const tracker = await open(page)
    const cell = (id: string) => page.locator(`[data-cell=${id}]`)

    const wifi = cell("switch").getByRole("switch")
    await wifi.click()
    await expect(wifi).not.toBeChecked()

    await cell("select").getByRole("combobox").click()
    await page.getByRole("option", { name: "Apple", exact: true }).click()
    await expect(cell("select").getByRole("combobox")).toHaveText("Apple")

    await cell("dialog").getByRole("button", { name: "Edit profile" }).click()
    const dialog = page.getByRole("dialog", { name: "Edit profile" })
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()

    await cell("toast").getByRole("button").click()
    await expect(page.getByText("Event created").first()).toBeVisible()

    await cell("pagination").getByText("3", { exact: true }).click()
    await expect(
      cell("pagination").getByText("3", { exact: true })
    ).toHaveAttribute("aria-current", "page")
    // Its links stay on the page.
    expect(page.url()).toBe(url)

    // An open part still fits: it grows inside its cell.
    await cell("accordion").getByRole("button").first().click()
    await cell("collapsible").getByRole("button").click()
    await expect(cell("collapsible").getByText("lucide-react")).toBeVisible()
    for (const id of ["accordion", "collapsible"])
      await expect
        .poll(() =>
          cell(id).evaluate((node) => node.scrollHeight <= node.clientHeight)
        )
        .toBe(true)
    tracker.expectNone()
  })

  test.describe("pre-rendered", () => {
    // Far from this machine's own, so a demo that depends on either shows.
    test.use({ locale: "he-IL", timezoneId: "Pacific/Auckland" })

    test("renders on the server and hydrates without a mismatch", async ({
      page,
    }) => {
      const vite = await createServer({
        root: resolve(process.cwd(), "apps/showcase"),
        cacheDir: join(tmpdir(), "glaze-cells-ssr"),
        appType: "custom",
        logLevel: "error",
        optimizeDeps: { noDiscovery: true },
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      })
      let markup: string
      try {
        const { render } = (await vite.ssrLoadModule("/src/server.tsx")) as {
          render: () => string
        }
        markup = render()
      } finally {
        await vite.close()
      }
      for (const id of SECTIONS.flatMap(({ ids }) => ids))
        expect(markup).toContain(`data-cell="${id}"`)

      await page.route(url, async (route) => {
        const response = await route.fetch()
        const html = await response.text()
        const empty = '<div id="root"></div>'
        expect(html).toContain(empty)
        await route.fulfill({
          response,
          body: html.replace(empty, () => `<div id="root">${markup}</div>`),
        })
      })
      // Chrome asks before a fulfilled page may reach localhost, where Vite's
      // own socket is.
      await page.context().grantPermissions(["local-network-access"])
      const tracker = await open(page)
      // Hydrated: the demos answer.
      const wifi = page.getByRole("switch", { name: "Wi-Fi" })
      await expect(async () => {
        await wifi.click()
        await expect(wifi).not.toBeChecked({ timeout: 500 })
      }).toPass()
      tracker.expectNone()
    })
  })
})
