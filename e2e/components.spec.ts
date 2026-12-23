import { expect, test, type Locator, type Page } from "@playwright/test"
import { cn } from "../packages/ui/src/lib/utils"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

test.describe("Components", () => {
  test("a grouped font picker opens on its family and finds others", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/font-picker/stories`)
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

  test("a font picker highlights a family set from outside on its first opening", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/font-picker/stories`)
    const card = page.locator('[data-story="ChangedOutside"]')
    // The list has never been opened when the value changes.
    await card.getByRole("button", { name: "Set Verdana" }).click()
    await expect(card.getByRole("combobox")).toHaveText("Verdana")
    await card.getByRole("combobox").click()
    const list = page.getByRole("listbox")
    const current = list.getByRole("option", { name: "Verdana" })
    await expect(current).toHaveAttribute("aria-selected", "true")
    await expect(current).toHaveAttribute("data-highlighted", "")
    // Nothing is typed in the search, so every family is offered.
    await expect(
      page.getByRole("combobox", { name: "Search fonts" })
    ).toHaveValue("")
    await expect(list.getByRole("option")).toHaveCount(8)
  })

  test("a combobox with its search in the popup highlights a value set from outside on its first opening", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/combobox/stories`)
    const card = page.locator('[data-story="PopupChangedOutside"]')
    // The list has never been opened when the value changes.
    await card.getByRole("button", { name: "Set Australia" }).click()
    await expect(card.getByRole("combobox")).toHaveText("Australia")
    await card.getByRole("combobox").click()
    const list = page.getByRole("listbox")
    const current = list.getByRole("option", { name: "Australia" })
    await expect(current).toHaveAttribute("aria-selected", "true")
    await expect(current).toHaveAttribute("data-highlighted", "")
  })

  test("a delayed spinner is not on the page until the delay passes", async ({
    page,
  }) => {
    await page.clock.install({ time: 0 })
    await page.goto(`${showcase}#/spinner/stories`)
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
    await page.goto(`${showcase}#/list-row/stories`)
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
    await page.goto(`${showcase}#/progress/stories`)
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

  // Opens each popup of a Density story's sampler and returns the heights that
  // density drives: menu, select and sub-menu rows, and a control.
  async function popupHeights(page: Page, story: string, name: string) {
    const area = page.locator(`[data-story="${story}"] [data-sampler]`)
    // Layout height: a popup is still scaling in when it is first visible.
    const height = (locator: Locator) =>
      locator.evaluate((node) => (node as HTMLElement).offsetHeight)
    const out: Record<string, number> = {}

    await area.getByRole("combobox", { name: `${name} select` }).click()
    out.selectRow = await height(page.getByRole("option", { name: "Pear" }))
    await page.keyboard.press("Escape")

    await area.getByRole("button", { name: "Menu" }).click()
    out.menuRow = await height(page.getByRole("menuitem", { name: "New file" }))
    // Hovering a menu that is still opening can leave its sub-menu closed.
    await page.getByRole("menu").evaluate(async (node) => {
      await Promise.all(node.getAnimations().map((a) => a.finished))
    })
    await page.getByRole("menuitem", { name: "Share" }).hover()
    out.subRow = await height(page.getByRole("menuitem", { name: "Email" }))
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")

    await area.getByRole("button", { name: "Popover" }).click()
    out.popoverInput = await height(page.getByRole("textbox", { name: "Name" }))
    await page.keyboard.press("Escape")

    await area.getByRole("button", { name: "Dialog" }).click()
    const trigger = page.getByRole("combobox", {
      name: `${name} dialog select`,
    })
    out.dialogControl = await height(trigger)
    await trigger.click()
    out.dialogSelectRow = await height(
      page.getByRole("option", { name: "Pear" })
    )
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    await area.getByRole("button", { name: "Drawer" }).click()
    out.drawerInput = await height(
      page.getByRole("textbox", { name: "Drawer name" })
    )
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    return out
  }

  test("a compact area on a normal page makes its popups compact", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/density`)
    expect(
      await popupHeights(page, "CompactAreaOnANormalPage", "Compact")
    ).toEqual({
      selectRow: 24,
      menuRow: 24,
      subRow: 24,
      popoverInput: 28,
      dialogControl: 28,
      dialogSelectRow: 24,
      drawerInput: 28,
    })
  })

  test("a comfortable area on a compact page keeps its popups comfortable", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/density`)
    // The page itself is compact, as with data-density on <html>.
    await page.evaluate(() =>
      document.documentElement.setAttribute("data-density", "compact")
    )
    expect(
      await popupHeights(page, "ComfortableAreaOnACompactPage", "Comfortable")
    ).toEqual({
      selectRow: 28,
      menuRow: 28,
      subRow: 28,
      popoverInput: 32,
      dialogControl: 32,
      dialogSelectRow: 28,
      drawerInput: 32,
    })
  })

  // The background of the last element matching the selector, as its attribute
  // and its OKLab lightness read from the drawn pixel, so a colour written as
  // oklch, rgb or relative colour compares the same way.
  async function surface(page: Page, selector: string) {
    // Wait until it has finished opening: hovering a menu that is still moving
    // can close its sub-menu again.
    await page
      .locator(selector)
      .last()
      .evaluate(async (node) => {
        await Promise.all(node.getAnimations().map((a) => a.finished))
      })
    return page
      .locator(selector)
      .last()
      .evaluate((node) => {
        const canvas = document.createElement("canvas")
        canvas.width = canvas.height = 1
        const context = canvas.getContext("2d", { colorSpace: "srgb" })!
        context.fillStyle = getComputedStyle(node).backgroundColor
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data]
          .slice(0, 3)
          .map((v) => {
            const c = v / 255
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
          })
        const l = Math.cbrt(
          0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
        )
        const m = Math.cbrt(
          0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
        )
        const s = Math.cbrt(
          0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
        )
        return {
          level: node.getAttribute("data-surface"),
          lightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        }
      })
  }

  // Opens the nesting story's dialog, a menu in it and the menu's sub-menu, and
  // returns each one's level and lightness, then a dialog opened from a menu.
  async function nesting(page: Page) {
    const story = page.locator('[data-story="Nesting"]')
    await story
      .getByRole("button", { name: "Open dialog", exact: true })
      .click()
    await expect(page.getByRole("dialog")).toBeVisible()
    const dialog = await surface(page, "[data-slot=dialog-content]")
    await page.getByRole("button", { name: "Dialog menu" }).click()
    await expect(page.getByRole("menuitem", { name: "Share" })).toBeVisible()
    const menu = await surface(page, "[data-slot=dropdown-menu-content]")
    await page.getByRole("menuitem", { name: "Share" }).hover()
    await expect(page.getByRole("menuitem", { name: "Email" })).toBeVisible()
    const submenu = await surface(page, "[data-slot=dropdown-menu-sub-content]")
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)

    // A dialog opened from a menu is level 1 again, not a popup level.
    await story.getByRole("button", { name: "Page menu" }).click()
    await page.getByRole("menuitem", { name: "Open dialog" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    const fromMenu = await surface(page, "[data-slot=dialog-content]")
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    return { dialog, menu, submenu, fromMenu }
  }

  test("popups step lighter than what they open from in dark and stay flat in light", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/surface-levels`)
    await page.evaluate(() => document.documentElement.classList.remove("dark"))
    const light = await nesting(page)
    expect([
      light.dialog.level,
      light.menu.level,
      light.submenu.level,
      light.fromMenu.level,
    ]).toEqual(["1", "2", "3", "1"])
    // Light Nova steps 0: every level is the card, as before.
    expect(light.menu.lightness).toBeCloseTo(light.dialog.lightness, 6)
    expect(light.submenu.lightness).toBeCloseTo(light.dialog.lightness, 6)

    await page.evaluate(() => document.documentElement.classList.add("dark"))
    const dark = await nesting(page)
    expect(dark.menu.lightness).toBeGreaterThan(dark.dialog.lightness + 0.02)
    expect(dark.submenu.lightness).toBeGreaterThan(dark.menu.lightness + 0.02)
    expect(dark.fromMenu.lightness).toBeCloseTo(dark.dialog.lightness, 6)
  })
  test("every title at the title size follows Title leading, with normal letter-spacing", async ({
    page,
  }) => {
    const pages = [
      ["card/stories", "card-title", "Card · Glaze"],
      ["", "dialog-title", "Glaze"], // the grid's Dialog cell, opened below
      ["questionnaire/stories", "questionnaire-title", "Questionnaire · Glaze"],
    ] as const
    for (const leading of [1.5, 2]) {
      for (const [route, slot, title] of pages) {
        await page.goto(`${showcase}#/${route}`)
        // The page before stays up until this one has loaded.
        await expect(page).toHaveTitle(title)
        if (slot === "dialog-title")
          await page
            .locator("[data-cell=dialog]")
            .getByRole("button", { name: "Edit profile" })
            .click()
        await page
          .locator(`[data-slot="${slot}"]`)
          .first()
          .waitFor({ state: "attached" })
        await page.evaluate(
          (value) =>
            document.documentElement.style.setProperty(
              "--type-title-leading",
              String(value)
            ),
          leading
        )
        const rows = await page
          .locator(`[data-slot="${slot}"]`)
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const style = getComputedStyle(node)
              return {
                size: Number.parseFloat(style.fontSize),
                line: Number.parseFloat(style.lineHeight),
                spacing: style.letterSpacing,
                wrap: style.textWrapStyle,
              }
            })
          )
        expect(rows.length, slot).toBeGreaterThan(0)
        for (const row of rows) {
          expect(row.spacing, slot).toBe("normal")
          expect(row.wrap, slot).toBe("balance")
          // A small Card's title is body-sized and follows the body leading.
          if (row.size === 16) expect(row.line, slot).toBe(16 * leading)
        }
      }
    }

    // Empty's title is body-sized: no letter-spacing and balanced, too.
    await page.goto(`${showcase}#/empty/stories`)
    const empty = page.locator('[data-slot="empty-title"]').first()
    await expect(empty).toBeVisible()
    await expect(empty).toHaveCSS("letter-spacing", "normal")
    await expect(empty).toHaveCSS("text-wrap-style", "balance")
  })

  test("the NavigationMenu popup wears the floating shadow in light and dark", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/navigation-menu/stories`)
    await page.locator("[data-slot=navigation-menu-trigger]").first().click()
    const content = page.locator("[data-slot=navigation-menu-content]")
    await expect(content).toBeVisible()
    for (const dark of [false, true]) {
      const [popup, floating] = await content.evaluate((node, dark) => {
        document.documentElement.classList.toggle("dark", dark)
        const popup = node.closest<HTMLElement>("[data-surface]")!
        // The end value, not a step of the colour transition.
        popup.style.transition = "none"
        const probe = document.createElement("div")
        probe.style.boxShadow = "var(--elevation-floating)"
        popup.append(probe)
        const shadows = [popup, probe].map((e) => getComputedStyle(e).boxShadow)
        probe.remove()
        return shadows
      }, dark)
      expect(floating).not.toBe("none")
      expect(popup).toContain(floating)
    }
  })

  test("the icon switch stays centred in compact density", async ({ page }) => {
    await page.goto(`${showcase}#/switch/stories`)
    await page.waitForSelector("[data-slot=switch][data-variant=icon]")
    const size = (density: "comfortable" | "compact") =>
      page.evaluate((density) => {
        if (density === "compact")
          document.documentElement.setAttribute("data-density", "compact")
        else document.documentElement.removeAttribute("data-density")
        const root = document.querySelector(
          "[data-slot=switch][data-variant=icon]"
        )!
        const cell = root
          .querySelector("[data-slot=switch-off-icon]")!
          .getBoundingClientRect()
        const thumb = root
          .querySelector("[data-slot=switch-thumb]")!
          .getBoundingClientRect()
        const box = root.getBoundingClientRect()
        return {
          root: Math.round(box.height),
          cell: Math.round(cell.height),
          thumb: Math.round(thumb.height),
          inset: Math.round(thumb.top - box.top),
        }
      }, density)
    const comfortable = await size("comfortable")
    const compact = await size("compact")
    expect(comfortable).toEqual({ root: 32, cell: 24, thumb: 24, inset: 5 })
    expect(compact).toEqual({ root: 28, cell: 20, thumb: 20, inset: 5 })
  })

  test("the contained sidebar drawer traps focus and closes on Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(`${showcase}#/sidebar/stories`)
    const story = page.locator('[data-story="Contained"]')
    await expect(story).toBeVisible()
    const trigger = story.getByRole("button", { name: "Toggle Sidebar" })
    await trigger.click()
    const dialog = story.getByRole("dialog", { name: "Sidebar" })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await expect
      .poll(() =>
        page.evaluate(() =>
          Boolean(document.activeElement?.closest('[role="dialog"]'))
        )
      )
      .toBe(true)
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
})
