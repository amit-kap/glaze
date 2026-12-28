import { readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const studio = `http://localhost:${ports.studio}/`
const draftKey = "glaze-studio-draft-v1"

const draft = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), draftKey)

/** Opening a theme over unsaved work asks first; these tests discard. */
async function discardIfAsked(page: Page) {
  const discard = page.getByRole("button", { name: "Discard" })
  await Promise.race([
    page.getByTestId("studio-editor").waitFor(),
    discard.waitFor(),
  ])
  if (await discard.isVisible()) await discard.click()
  await expect(page.getByTestId("studio-editor")).toBeVisible()
}

async function signIn(page: Page) {
  await page.getByTestId("sign-in").first().click()
  const dialog = page.getByRole("dialog")
  await dialog.locator('input[name="name"]').fill("Test User")
  await dialog.locator('input[name="email"]').fill("test@example.com")
  await dialog.getByRole("button", { name: /continue|sign in/i }).click()
  await expect(page.getByTestId("user-menu")).toBeVisible()
}

/** From Home, make and save a theme with this name, then come back to Home. */
async function makeTheme(page: Page, name: string) {
  await page.getByTestId("new-theme").click()
  await discardIfAsked(page)
  await page.getByLabel("Theme name").fill(name)
  await page.getByRole("button", { name: /^Save/ }).click()
  await expect(page.getByRole("button", { name: /^Saved/ })).toBeVisible()
  await page.getByTestId("home-link").click()
  await expect(page.getByTestId("studio-home")).toBeVisible()
}

/** Open the first card's actions menu and choose an item. */
async function chooseAction(page: Page, item: string) {
  await page.getByTestId("theme-actions").first().click()
  await page.getByRole("menuitem", { name: item }).click()
}

const badge = (page: Page) => page.locator("[data-slot=sidebar-menu-badge]")

test.describe("Studio home", () => {
  test("opens on Home with three templates, signed out", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(studio)
    await expect(page.getByTestId("studio-home")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Recents")
    await expect(page.getByTestId("template-card")).toHaveCount(3)
    await expect(page.getByTestId("theme-card")).toHaveCount(0)
    await expect(page.getByTestId("sign-in").first()).toBeVisible()
    await expect(page.getByTestId("new-theme")).toBeVisible()
    await expect(page.getByTestId("studio-editor")).toHaveCount(0)
    tracked.expectNone()
  })

  test("each template card previews its own theme", async ({ page }) => {
    await page.goto(studio)
    const cards = page.getByTestId("template-card")
    await expect(cards).toHaveCount(3)
    // Font and colours come from the theme, so the three previews differ.
    const looks = await cards.evaluateAll((nodes) =>
      nodes.map((node) => {
        const pane = node.parentElement!.querySelector("[data-theme]")!
        const style = getComputedStyle(pane)
        const button = pane.querySelector("[data-slot=button]")!
        const heading = pane.querySelector(".font-heading")!
        return [
          style.backgroundColor,
          style.fontFamily,
          getComputedStyle(button).backgroundColor,
          getComputedStyle(button).height,
          getComputedStyle(heading).fontFamily,
        ].join("|")
      })
    )
    expect(new Set(looks).size).toBe(3)
    const names = await cards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-template"))
    )
    expect(new Set(names).size).toBe(3)
  })

  test("clicking a template opens the editor with it applied", async ({
    page,
  }) => {
    await page.goto(studio)
    const cards = page.getByTestId("template-card")
    const drafts: (string | null)[] = []
    for (let index = 0; index < 3; index++) {
      const name = await cards.nth(index).getAttribute("data-template")
      await cards.nth(index).click()
      await discardIfAsked(page)
      await expect(page).toHaveURL(/#\/edit/)
      await expect(page.getByLabel("Theme name")).toHaveValue(name!)
      drafts.push(await draft(page))
      await page.getByTestId("home-link").click()
      await expect(page.getByTestId("studio-home")).toBeVisible()
    }
    // Three templates, three different themes in the editor.
    expect(new Set(drafts).size).toBe(3)
  })

  test("signing in shows the user's own themes", async ({ page }) => {
    await page.goto(studio)
    // Make a theme: open a template, name it, save.
    await page.getByTestId("template-card").nth(1).click()
    await discardIfAsked(page)
    await page.getByLabel("Theme name").fill("My brand")
    await page.getByRole("button", { name: /^Save/ }).click()
    await expect(page.getByRole("button", { name: /^Saved/ })).toBeVisible()
    const saved = await draft(page)

    await page.getByTestId("home-link").click()
    await expect(page.getByTestId("studio-home")).toBeVisible()
    await expect(page.getByTestId("theme-card")).toHaveCount(0)
    // The poster says what signing in gives: the theme saved a moment ago.
    await expect(page.getByTestId("sign-in-poster")).toContainText(
      "You have 1 saved theme waiting."
    )

    await signIn(page)
    await expect(page.getByTestId("new-theme")).toBeVisible()
    const mine = page.getByTestId("theme-card")
    await expect(mine).toHaveCount(1)
    await expect(mine).toHaveAccessibleName("My brand")

    // The sign-in survives a reload.
    await page.reload()
    await expect(page.getByTestId("user-menu")).toBeVisible()
    await expect(page.getByTestId("theme-card")).toHaveCount(1)

    // Open another template, then come back to the saved theme.
    await page.getByTestId("nav-templates").click()
    await page.getByTestId("template-card").nth(2).click()
    await discardIfAsked(page)
    expect(await draft(page)).not.toBe(saved)
    await page.getByTestId("home-link").click()
    await page.getByTestId("theme-card").click()
    await discardIfAsked(page)
    await expect(page.getByLabel("Theme name")).toHaveValue("My brand")
    expect(await draft(page)).toBe(saved)
  })

  test("signing out hides the user's themes again", async ({ page }) => {
    await page.goto(studio)
    await signIn(page)
    await page.getByTestId("user-menu").click()
    await page.getByText(/sign out/i).click()
    await expect(page.getByTestId("sign-in").first()).toBeVisible()
    await expect(page.getByTestId("theme-card")).toHaveCount(0)
    await expect(page.getByTestId("template-card")).toHaveCount(3)
  })

  test("back returns from the editor to Home", async ({ page }) => {
    await page.goto(studio)
    await page.getByTestId("template-card").first().click()
    await discardIfAsked(page)
    await page.goBack()
    await expect(page.getByTestId("studio-home")).toBeVisible()
  })

  test("the side panel moves between the three pages", async ({ page }) => {
    await page.goto(studio)
    const heading = page.getByRole("heading", { level: 1 })
    await page.getByTestId("nav-templates").click()
    await expect(page).toHaveURL(/#\/templates$/)
    await expect(heading).toHaveText("Templates")
    await expect(page.getByTestId("template-card")).toHaveCount(3)
    await page.getByTestId("nav-archive").click()
    await expect(page).toHaveURL(/#\/archive$/)
    await expect(heading).toHaveText("Archive")
    await page.getByTestId("nav-recents").click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(heading).toHaveText("Recents")
    // The current page's link is marked active (the attribute is present).
    await expect(page.getByTestId("nav-recents")).toHaveAttribute("data-active")
    await expect(page.getByTestId("nav-archive")).not.toHaveAttribute(
      "data-active"
    )
  })

  test("New theme opens the editor on a fresh theme", async ({ page }) => {
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await discardIfAsked(page)
    await expect(page).toHaveURL(/#\/edit/)
    await expect(page.getByLabel("Theme name")).toHaveValue("Untitled theme")
  })

  test("archiving moves a theme to Archive, and Undo brings it back", async ({
    page,
  }) => {
    await page.goto(studio)
    await signIn(page)
    await makeTheme(page, "Alpha")
    await expect(page.getByTestId("theme-card")).toHaveCount(1)
    await expect(badge(page)).toHaveCount(0)

    await chooseAction(page, "Archive")
    await expect(page.getByTestId("theme-card")).toHaveCount(0)
    await expect(page.getByText("Archived Alpha")).toBeVisible()
    await expect(badge(page)).toHaveText("1")

    await page.getByRole("button", { name: "Undo" }).click()
    await expect(page.getByTestId("theme-card")).toHaveCount(1)
    await expect(badge(page)).toHaveCount(0)
  })

  test("Archive restores a theme", async ({ page }) => {
    await page.goto(studio)
    await signIn(page)
    await makeTheme(page, "Alpha")
    await chooseAction(page, "Archive")
    await page.getByTestId("nav-archive").click()
    await expect(page.getByTestId("archived-card")).toHaveCount(1)
    // An archived theme has no opener.
    await expect(page.getByTestId("theme-card")).toHaveCount(0)

    await page.getByRole("button", { name: "Restore" }).click()
    await expect(page.getByText("Restored Alpha")).toBeVisible()
    await expect(page.getByTestId("archived-card")).toHaveCount(0)
    await expect(page.getByText("Nothing archived")).toBeVisible()
    await page.getByTestId("nav-recents").click()
    await expect(page.getByTestId("theme-card")).toHaveCount(1)
  })

  test("Delete forever asks first, then removes the theme", async ({
    page,
  }) => {
    await page.goto(studio)
    await signIn(page)
    await makeTheme(page, "Alpha")
    await chooseAction(page, "Archive")
    await page.getByTestId("nav-archive").click()

    await chooseAction(page, "Delete forever")
    const dialog = page.getByRole("alertdialog")
    await expect(dialog).toContainText("Delete Alpha forever?")
    await expect(dialog).toContainText("This can't be undone.")
    await dialog.getByRole("button", { name: "Cancel" }).click()
    await expect(page.getByTestId("archived-card")).toHaveCount(1)

    await chooseAction(page, "Delete forever")
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Delete", exact: true })
      .click()
    await expect(page.getByTestId("archived-card")).toHaveCount(0)
    await expect(page.getByText("Nothing archived")).toBeVisible()
    const stored = await page.evaluate(() =>
      localStorage.getItem("glaze-studio-library-v1")
    )
    expect(stored).not.toContain("Alpha")
  })

  test("the grid and list toggle switches the view and is remembered", async ({
    page,
  }) => {
    await page.goto(studio + "#/templates")
    await expect(page.getByRole("table")).toHaveCount(0)
    await expect(
      page.getByRole("radio", { name: "Grid view" })
    ).toHaveAttribute("aria-checked", "true")

    await page.getByTestId("view-list").click()
    await expect(page.getByRole("table")).toBeVisible()
    await expect(page.getByTestId("template-card")).toHaveCount(3)
    await expect(
      page.getByTestId("template-card").first()
    ).toHaveAccessibleName(/\S/)

    await page.reload()
    await expect(page.getByRole("table")).toBeVisible()
    await expect(
      page.getByRole("radio", { name: "List view" })
    ).toHaveAttribute("aria-checked", "true")

    // A list row opens the template.
    await page.getByTestId("template-card").nth(1).click()
    await discardIfAsked(page)
    await expect(page).toHaveURL(/#\/edit/)

    await page.goBack()
    await page.getByTestId("view-grid").click()
    await expect(page.getByRole("table")).toHaveCount(0)
  })

  test("every page loads in both views without console errors", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(studio)
    await signIn(page)
    await makeTheme(page, "Alpha")
    await makeTheme(page, "Beta")
    await chooseAction(page, "Archive")
    for (const view of ["view-grid", "view-list"]) {
      await page.getByTestId(view).click()
      for (const nav of ["nav-recents", "nav-templates", "nav-archive"]) {
        await page.getByTestId(nav).click()
        await expect(page.getByTestId("studio-home")).toBeVisible()
      }
    }
    tracked.expectNone()
  })

  test("a template can be archived and restored, signed out", async ({
    page,
  }) => {
    await page.goto(studio + "#/templates")
    await page.getByRole("button", { name: "Actions for Folio" }).click()
    await page.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.getByTestId("template-card")).toHaveCount(2)
    await expect(badge(page)).toHaveText("1")

    // It stays archived across a reload, and Archive holds it.
    await page.reload()
    await expect(page.getByTestId("template-card")).toHaveCount(2)
    await page.getByTestId("nav-archive").click()
    const archived = page.getByTestId("archived-card")
    await expect(archived).toHaveCount(1)
    await expect(archived).toHaveAccessibleName("Folio")
    // A template is part of Studio: it comes back, it is never deleted.
    await expect(page.getByTestId("theme-actions")).toHaveCount(0)

    await page.getByRole("button", { name: "Restore" }).click()
    await expect(page.getByText("Nothing archived")).toBeVisible()
    await page.getByTestId("nav-templates").click()
    await expect(page.getByTestId("template-card")).toHaveCount(3)
  })

  test("a right-click on a card opens its actions", async ({ page }) => {
    await page.goto(studio + "#/templates")
    await page.getByTestId("template-card").first().click({ button: "right" })
    await page.getByRole("menuitem", { name: "Archive" }).click()
    await expect(page.getByTestId("template-card")).toHaveCount(2)
    await page.getByRole("button", { name: "Undo" }).click()
    await expect(page.getByTestId("template-card")).toHaveCount(3)
  })

  test("search in the side panel lists and opens themes and templates", async ({
    page,
  }) => {
    await page.goto(studio)
    const search = page.getByTestId("search")
    // ⌘K puts the cursor in the field; the list opens under it, not as a modal.
    await page.keyboard.press("ControlOrMeta+k")
    await expect(search).toBeFocused()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await search.click()
    await expect(page.getByRole("option")).toHaveCount(3)
    await page.keyboard.press("Escape")

    // Signed in, the user's own themes are listed too.
    await signIn(page)
    await makeTheme(page, "My brand")
    await search.click()
    await expect(page.getByRole("option")).toHaveCount(4)
    await search.fill("my")
    await expect(page.getByRole("option")).toHaveCount(1)
    await page.getByRole("option", { name: /My brand/ }).click()
    await discardIfAsked(page)
    await expect(page.getByLabel("Theme name")).toHaveValue("My brand")

    await page.getByTestId("home-link").click()
    await page.getByTestId("search").fill("fol")
    await page.getByRole("option", { name: /Folio/ }).click()
    await discardIfAsked(page)
    await expect(page.getByLabel("Theme name")).toHaveValue("Folio")
  })

  test("nothing in the editor's top bar overlaps from 800px up", async ({
    page,
  }) => {
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    const bar = page.locator("header").filter({
      has: page.getByRole("button", { name: /^Reset all/ }),
    })
    // The widest the bar gets: a long name and a three-digit count.
    await bar.getByLabel("Theme name").fill("A theme with quite a long name")
    await bar
      .locator("[data-slot=badge]")
      .last()
      .evaluate((el) => {
        el.textContent = "188"
      })
    for (const width of [800, 840, 900, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      const problems = await bar.evaluate((header) => {
        const out: string[] = []
        const frame = header.getBoundingClientRect()
        const items = [
          ...header.querySelectorAll("a, button, input:not([hidden]), span"),
        ]
          .filter((el) => !el.parentElement!.closest("a, button, span"))
          .map((el) => ({
            name: el.getAttribute("aria-label") ?? el.textContent!.trim(),
            rect: el.getBoundingClientRect(),
          }))
          .filter(({ rect }) => rect.width > 0)
        items.forEach(({ name, rect }, i) => {
          if (rect.left < frame.left || rect.right > frame.right)
            out.push(`${name} is cut off`)
          for (const next of items.slice(i + 1))
            if (
              rect.right > next.rect.left + 0.5 &&
              next.rect.right > rect.left + 0.5
            )
              out.push(`${name} overlaps ${next.name}`)
        })
        return items.length < 7 ? ["items not found"] : out
      })
      expect(problems, `at ${width}px`).toEqual([])
      const field = await bar.getByLabel("Theme name").boundingBox()
      expect(field!.width, `name field at ${width}px`).toBeGreaterThan(100)
      if (width >= 1024) expect(field!.width).toBe(240)
    }
  })

  test("on a phone the side panel is a sheet that closes on a pick", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(studio)
    await expect(page.getByTestId("nav-templates")).toBeHidden()
    await page.getByRole("button", { name: "Toggle Sidebar" }).click()
    await page.getByTestId("nav-templates").click()
    await expect(page).toHaveURL(/#\/templates$/)
    await expect(page.getByTestId("nav-templates")).toBeHidden()
    await expect(page.getByTestId("template-card")).toHaveCount(3)
  })
})

test.describe("Studio saved themes", () => {
  test("a draft that names removed control settings still opens", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(studio)
    // A draft from before T43: values for `--button-radius-sm` and
    // `--control-sm`, which no longer exist, beside one that does.
    const kept = await page.evaluate(async (key) => {
      const { fresh, sanitize } = await import("/src/draft.ts")
      const old = fresh()
      Object.assign(old.shape, {
        "button-radius-sm": "6px",
        "control-sm": "20px",
        "control-height": "36px",
      })
      localStorage.setItem(key, JSON.stringify(old))
      return Object.keys(sanitize(old).shape)
    }, draftKey)
    expect(kept).toContain("control-height")
    expect(kept).not.toContain("button-radius-sm")
    expect(kept).not.toContain("control-sm")
    await page.reload()
    await page.getByTestId("new-theme").click()
    await discardIfAsked(page)
    tracked.expectNone()
  })

  test("light and dark shadows are kept and exported separately", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(studio)
    const out = await page.evaluate(async () => {
      const { fresh, sanitize } = await import("/src/draft.ts")
      const { exportSelectors, themeCss, themeConfig } =
        await import("/src/export.ts")
      const { previewVars } = await import("/src/scope.ts")
      const { shapeDefaults, shadowDarkDefaults } =
        await import("/src/shape.ts")
      const light = "0 2px 4px 0 rgb(0 0 0 / 0.3)"
      const dark = "0 2px 4px 0 rgb(0 0 0 / 0.9)"
      // fresh() shares Nova's default objects, so edit copies
      const make = () => {
        const base = fresh()
        return {
          ...base,
          shape: { ...base.shape },
          shapeDark: { ...base.shapeDark! },
        }
      }
      const vars = (stored: ReturnType<typeof fresh>, mode: "light" | "dark") =>
        previewVars({ ...stored, mode, extraVars: {} }) as Record<
          string,
          string
        >

      // Only the light shadow edited: dark gets its own value written, or the
      // light one would leak into dark through the shared rule.
      const lightOnly = make()
      lightOnly.shape["elevation-raised"] = light
      // Both edited, differently.
      const both = make()
      both.shape["elevation-raised"] = light
      both.shapeDark!["elevation-raised"] = dark
      // Only the dark one edited.
      const darkOnly = make()
      darkOnly.shapeDark!["elevation-raised"] = dark
      // A draft saved before the shadows were separate: one value, edited.
      const old = make()
      old.shape["elevation-raised"] = light
      delete old.shapeDark
      const oldKept = sanitize(old)
      // An old draft whose shadows were never edited.
      const oldPlain = make()
      delete oldPlain.shapeDark

      const rule = (css: string, selector: string) => {
        const start = css.indexOf(`\n${selector} {`)
        return start === -1 ? "" : css.slice(start, css.indexOf("}", start))
      }
      return {
        selectors: exportSelectors,
        defaults: {
          light: shapeDefaults["elevation-raised"],
          dark: shadowDarkDefaults["elevation-raised"],
        },
        lightOnly: {
          root: rule(themeCss(lightOnly, "t"), exportSelectors.shared),
          dark: rule(themeCss(lightOnly, "t"), exportSelectors.dark),
          config: themeConfig(lightOnly, "t").elevation,
        },
        both: {
          root: rule(themeCss(both, "t"), exportSelectors.shared),
          dark: rule(themeCss(both, "t"), exportSelectors.dark),
          config: themeConfig(both, "t").elevation,
          previewLight: vars(both, "light")["--elevation-raised"],
          previewDark: vars(both, "dark")["--elevation-raised"],
        },
        darkOnly: {
          root: rule(themeCss(darkOnly, "t"), exportSelectors.shared),
          dark: rule(themeCss(darkOnly, "t"), exportSelectors.dark),
          config: themeConfig(darkOnly, "t").elevation,
        },
        old: {
          shape: oldKept.shape["elevation-raised"],
          shapeDark: oldKept.shapeDark!["elevation-raised"],
          css: themeCss(oldKept, "t"),
          config: themeConfig(oldKept, "t").elevation,
        },
        oldPlain: {
          shapeDark: sanitize(oldPlain).shapeDark!["elevation-raised"],
          css: themeCss(sanitize(oldPlain), "t"),
          config: themeConfig(sanitize(oldPlain), "t").elevation ?? null,
        },
        untouched: {
          css: themeCss(fresh(), "t"),
          config: themeConfig(fresh(), "t").elevation ?? null,
        },
        light,
        dark,
      }
    })
    const { light, dark } = out

    // Light in the shared rule, dark in the dark one, written separately.
    expect(out.both.root).toContain(`--elevation-raised: ${light}`)
    expect(out.both.dark).toContain(`--elevation-raised: ${dark}`)
    expect(out.both.config).toEqual({
      light: { "elevation-raised": light },
      dark: { "elevation-raised": dark },
    })
    // The preview wears the one for its mode.
    expect(out.both.previewLight).toBe(light)
    expect(out.both.previewDark).toBe(dark)

    // A light edit alone still gives dark a value of its own: Nova's.
    expect(out.lightOnly.root).toContain(light)
    expect(out.lightOnly.dark).toContain(out.defaults.dark)
    expect(out.lightOnly.config).toEqual({
      light: { "elevation-raised": light },
      dark: { "elevation-raised": out.defaults.dark },
    })

    // A dark edit alone writes nothing for light.
    expect(out.darkOnly.root).not.toContain("elevation-raised")
    expect(out.darkOnly.dark).toContain(dark)
    expect(out.darkOnly.config).toEqual({ dark: { "elevation-raised": dark } })

    // An old draft with one edited shadow keeps its look in both modes, and
    // exports the single value as one set.
    expect(out.old.shape).toBe(light)
    expect(out.old.shapeDark).toBe(light)
    expect(out.old.css).toContain(
      `\n${out.selectors.shared} {\n  --elevation-raised: ${light}`
    )
    expect(out.old.css).toContain(
      `\n${out.selectors.dark} {\n  --elevation-raised: ${light}`
    )
    expect(out.old.config).toEqual({ "elevation-raised": light })

    // An old draft that never edited shadows, and an untouched one, export none.
    expect(out.oldPlain.shapeDark).toBe(out.defaults.dark)
    expect(out.oldPlain.css).not.toContain("elevation")
    expect(out.oldPlain.config).toBeNull()
    expect(out.untouched.css).not.toContain("elevation")
    expect(out.untouched.config).toBeNull()
    tracked.expectNone()
  })

  test("the exported CSS wins over Nova, with or without ThemeProvider", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(studio)
    const styles = join(__dirname, "../packages/ui/src/styles")
    const glaze = ["tokens.css", "themes/nova.css"]
      .map((file) => readFileSync(join(styles, file), "utf8"))
      .join("\n")
    const result = await page.evaluate(async (glaze) => {
      const { fresh } = await import("/src/draft.ts")
      const { themeCss } = await import("/src/export.ts")
      const { previewVars } = await import("/src/scope.ts")
      const { toneComponentVars } = await import("/src/dials.ts")
      const { templates } = await import("/src/templates.ts")
      type Mode = "light" | "dark"

      // A theme that edits light only: dark has to stay Nova's.
      const lightOnly = structuredClone(fresh())
      lightOnly.theme.light.primary = "oklch(0.6 0.2 20)"
      lightOnly.theme.light.border = "oklch(0.7 0.1 20)"
      lightOnly.theme.light["chart-1"] = "oklch(0.6 0.2 140)"
      lightOnly.shape["shape-item"] = "2px"
      lightOnly.shape["elevation-raised"] = "0 2px 4px 0 rgb(0 0 0 / 0.3)"
      const themes = [
        ...templates.slice(1),
        { name: "Light only", data: lightOnly },
      ]

      /** A page of its own with these styles, set up as a project would be. */
      const open = (css: string, mode: Mode, provider: boolean) => {
        const frame = document.createElement("iframe")
        document.body.append(frame)
        const doc = frame.contentDocument!
        const root = doc.documentElement
        doc.head.append(
          Object.assign(doc.createElement("style"), { textContent: css })
        )
        // What ThemeProvider puts on <html>.
        if (provider) root.setAttribute("data-theme", "nova")
        root.classList.toggle("dark", mode === "dark")
        const add = (className: string, theme?: string, parent = doc.body) => {
          const el = doc.createElement("div")
          el.className = className
          if (theme) el.setAttribute("data-theme", theme)
          parent.append(el)
          return el
        }
        return { frame, root, add }
      }

      const read = (el: Element, tokens: string[]) => {
        const style = el.ownerDocument.defaultView!.getComputedStyle(el)
        return tokens.map((token) =>
          style.getPropertyValue(token).trim().replace(/\s+/g, " ")
        )
      }

      const wrong: string[] = []
      let compared = 0
      for (const { name, data } of themes) {
        // Fonts are a project's packages; only the rules matter here.
        const exported = themeCss(data, name).replace(/^@import.*$/gm, "")
        const extraVars = toneComponentVars(data.dials.tone)
        const vars = (mode: Mode) =>
          previewVars({ ...data, mode, extraVars }) as Record<string, string>
        const tokens = [
          // Nova leaves this one unset and the preview spells out its default;
          // the height it makes, --control-md, is compared below.
          ...Object.keys(vars("light")).filter(
            (token) => token !== "--control-height"
          ),
          "--shape-control",
          "--duration-base",
          "--control-md",
          "--ring",
        ]

        // The preview: a frame that wears every value itself, as Studio's does.
        const expected = (mode: Mode) => {
          const { frame, add } = open(glaze, mode, false)
          const el = add(mode, "nova")
          for (const [token, value] of Object.entries(vars(mode)))
            el.style.setProperty(token, value)
          const values = read(el, tokens)
          frame.remove()
          return values
        }
        const preview = { light: expected("light"), dark: expected("dark") }
        const nova = (mode: Mode) => {
          const { frame, root } = open(glaze, mode, true)
          const values = read(root, tokens)
          frame.remove()
          return values
        }
        const plain = { light: nova("light"), dark: nova("dark") }

        // Studio writes a colour its own way; compare what it paints.
        const canvas = document.createElement("canvas").getContext("2d")!
        const same = (a: string, b: string) => {
          if (a === b) return true
          if (!CSS.supports("color", a) || !CSS.supports("color", b))
            return false
          const paint = (color: string) => {
            canvas.clearRect(0, 0, 1, 1)
            canvas.fillStyle = color
            canvas.fillRect(0, 0, 1, 1)
            return canvas.getImageData(0, 0, 1, 1).data
          }
          const [x, y] = [paint(a), paint(b)]
          return x.every((channel, index) => Math.abs(channel - y[index]) <= 3)
        }
        const compare = (
          where: string,
          el: Element,
          want: string[],
          include = (_index: number) => true
        ) =>
          read(el, tokens).forEach((value, index) => {
            if (!include(index)) return
            compared++
            if (!same(value, want[index]))
              wrong.push(
                `${name}, ${where}: ${tokens[index]} is ${value}, not ${want[index]}`
              )
          })

        for (const order of ["after", "before"])
          for (const provider of [true, false])
            for (const mode of ["light", "dark"] as const) {
              const css = [glaze, exported]
              if (order === "before") css.reverse()
              const { frame, root, add } = open(css.join("\n"), mode, provider)
              const at = `${order} Glaze, ${provider ? "with" : "without"} ThemeProvider, ${mode}`
              compare(at, root, preview[mode])
              // Part of the page forced to the other mode.
              const other = mode === "light" ? "dark" : "light"
              compare(`${at}, .${other} area`, add(other), preview[other])
              // A section that names its own theme keeps it: Nova's dark
              // values, where Nova has one of its own for dark.
              compare(
                `${at}, Nova section`,
                add("dark", "nova"),
                plain.dark,
                (index) => plain.dark[index] !== plain.light[index]
              )
              frame.remove()
            }
      }
      return { wrong, compared }
    }, glaze)
    expect(result.compared).toBeGreaterThan(1000)
    expect(result.wrong).toEqual([])
    tracked.expectNone()
  })
})

test.describe("Studio Inter", () => {
  test("Inter loads with its optical size axis and exports its own import", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const files: string[] = []
    page.on("response", (response) => {
      if (/inter-.*\.woff2/.test(response.url()))
        files.push(response.url().split("/").pop()!)
    })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await discardIfAsked(page)
    await page
      .getByRole("listbox", { name: "Typeface" })
      .getByText("Inter", { exact: true })
      .click()

    // The preview uses Inter, drawn with optical sizes.
    const heading = page.locator(".font-heading").first()
    await expect
      .poll(() => heading.evaluate((el) => getComputedStyle(el).fontFamily))
      .toContain("Inter Variable")
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            [...document.fonts].filter(
              (face) =>
                face.family.includes("Inter") && face.status === "loaded"
            ).length
        )
      )
      .toBeGreaterThan(0)
    expect(files.length).toBeGreaterThan(0)
    expect(files.every((file) => file.includes("-opsz-"))).toBe(true)
    expect(
      await heading.evaluate((el) => getComputedStyle(el).fontOpticalSizing)
    ).toBe("auto")
    // The axis is live: a display size is drawn narrower than the text size.
    const widths = await page.evaluate(() => {
      const width = (settings: string) => {
        const span = document.createElement("span")
        span.textContent = "Rag Gy 1234"
        span.style.cssText = `font:72px "Inter Variable";font-variation-settings:${settings};position:absolute;white-space:nowrap`
        document.body.append(span)
        const w = span.getBoundingClientRect().width
        span.remove()
        return w
      }
      return { display: width('"opsz" 72'), text: width('"opsz" 14') }
    })
    expect(widths.display).toBeLessThan(widths.text - 5)

    // The export imports the same stylesheet and says what to install.
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Export" })
      .click()
    const dialog = page.getByRole("dialog")
    await expect(dialog.locator("pre")).toContainText(
      '@import "@fontsource-variable/inter/opsz.css";'
    )
    await expect(dialog).toContainText("npm install @fontsource-variable/inter")
    tracked.expectNone()
  })
})

test.describe("Studio Advanced panel", () => {
  /** The frame that wears the draft theme. */
  const preview = (page: Page) =>
    page.getByTestId("studio-editor").locator("[data-theme][data-density]")

  async function openTool(page: Page, tool: string, section?: string) {
    await page.getByRole("button", { name: "Advanced", exact: true }).click()
    await page
      .getByRole("navigation", { name: "Tools" })
      .getByRole("button", { name: tool })
      .click()
    if (section)
      await page.getByRole("button", { name: section, exact: true }).click()
  }

  const setMode = (page: Page, mode: "Light" | "Dark") =>
    page
      .getByRole("radiogroup", { name: "Mode being previewed" })
      .getByRole("radio", { name: mode })
      .click()

  test("a shadow's new colour keeps the shadow's opacity", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await page.getByRole("tab", { name: "Harness" }).click()
    await openTool(page, "Shape", "Shadows")
    await page
      .getByRole("button", { name: "Raised (light)", exact: true })
      .click()
    const layer = "Raised (light), layer 1"
    await page
      .getByRole("spinbutton", { name: `${layer} Opacity (%)` })
      .fill("30")
    const code = page.getByRole("textbox", { name: `${layer}: colour` })
    await code.fill("FF0000")
    await code.press("Enter")
    await expect(
      preview(page).locator("[data-slot=tabs-indicator]").first()
    ).toHaveCSS("box-shadow", /rgba\(255, 0, 0, 0\.3\)/)
    await expect(
      page.getByRole("spinbutton", { name: `${layer} Opacity (%)` })
    ).toHaveValue("30")
  })

  test("a shadow keeps its colour in any notation", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    const written = {
      "elevation-raised": "0 2px 4px 0 red",
      "elevation-floating": "0 4px 8px 0 lab(29.2% 39.4 20)",
    }
    const data = await page.evaluate(async (written) => {
      const { fresh } = await import("/src/draft.ts")
      const base = fresh()
      return { ...base, shape: { ...base.shape, ...written } }
    }, written)
    await page.locator('input[type="file"]').setInputFiles({
      name: "shadows.glaze.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        JSON.stringify({
          format: "glaze-studio-theme",
          version: 1,
          name: "Shadows",
          data,
        })
      ),
    })
    await expect(page.getByLabel("Theme name")).toHaveValue("Shadows")

    const exported = async (values: string[]) => {
      await page
        .getByRole("banner")
        .getByRole("button", { name: "Export" })
        .click()
      const dialog = page.getByRole("dialog")
      for (const value of values)
        await expect(dialog.locator("pre")).toContainText(value)
      await page.keyboard.press("Escape")
      await expect(dialog).toHaveCount(0)
    }
    await exported(Object.values(written))

    await openTool(page, "Shape", "Shadows")
    for (const [row, hex, value] of [
      ["Raised", "FF0000", "0 2px 9px 0 red"],
      ["Floating", "", "0 4px 9px 0 lab(29.2% 39.4 20)"],
    ]) {
      const layer = `${row} (light)`
      await page
        .getByRole("button", { name: `${row} (light)`, exact: true })
        .click()
      const code = page.getByRole("textbox", { name: `${layer}: colour` })
      if (hex) await expect(code).toHaveValue(hex)
      else await expect(code).not.toHaveValue("000000")
      await page
        .getByRole("spinbutton", { name: `${layer} Blur (px)` })
        .fill("9")
      await exported([value])
    }

    // A colour that can't be read is compared as written, never as black.
    const same = await page.evaluate(async () => {
      const { sameShape } = await import("/src/shape.ts")
      return sameShape(
        "elevation-raised",
        "0 1px 2px var(--a)",
        "0 1px 2px var(--b)"
      )
    })
    expect(same).toBe(false)
    tracked.expectNone()
  })

  test("opens from the side panel, and a shadow edit changes the preview", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    // Wide enough for the Harness to show its side panel, with the tabs.
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await page.getByRole("tab", { name: "Harness" }).click()
    // The raised shadow, as a real part of the preview draws it.
    const raised = preview(page).locator("[data-slot=tabs-indicator]").first()
    await expect(raised).not.toHaveCSS("box-shadow", /4[01]px/)
    await openTool(page, "Shape", "Shadows")

    const blur = (mode: string) =>
      page.getByRole("spinbutton", {
        name: `Raised (${mode}), layer 1 Blur (px)`,
      })
    await page
      .getByRole("button", { name: "Raised (light)", exact: true })
      .click()
    await blur("light").fill("40")
    await expect(raised).toHaveCSS("box-shadow", /40px/)

    // Dark has its own value, edited while the preview shows dark.
    await setMode(page, "Dark")
    await expect(raised).not.toHaveCSS("box-shadow", /40px/)
    await page
      .getByRole("button", { name: "Raised (dark)", exact: true })
      .click()
    await blur("dark").fill("41")
    await expect(raised).toHaveCSS("box-shadow", /41px/)
    await setMode(page, "Light")
    await expect(raised).toHaveCSS("box-shadow", /40px/)

    // Both survive a reload, and Reset puts Nova's back.
    await page.reload()
    await page.getByRole("tab", { name: "Harness" }).click()
    await expect(raised).toHaveCSS("box-shadow", /40px/)
    await openTool(page, "Shape", "Shadows")
    await page.getByRole("button", { name: "Reset Raised (light)" }).click()
    await expect(raised).not.toHaveCSS("box-shadow", /40px/)

    // The panel's own Back; the Harness screen has one too.
    await page
      .getByRole("button", { name: "Back", exact: true })
      .first()
      .click()
    await expect(
      page.getByRole("radiogroup", { name: "Brand color", exact: true })
    ).toBeVisible()
    tracked.expectNone()
  })

  /** A new theme with the Tone slider at the quietest step. */
  async function newThemeAtQuietest(page: Page) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await page
      .getByRole("group", { name: "Tone, quiet to bold" })
      .getByRole("slider")
      .focus()
    await page.keyboard.press("Home")
  }

  /** The weights the preview wears: normal, medium, strong. */
  const weights = (page: Page) =>
    preview(page)
      .first()
      .evaluate((el) => {
        const css = getComputedStyle(el)
        return ["normal", "medium", "strong"].map((name) =>
          css.getPropertyValue(`--weight-${name}`).trim()
        )
      })

  // One test a step, so each has a test's time of its own.
  for (let step = 0; step <= 10; step++) {
    test(`Weights shows the weight in use at Tone step ${step}`, async ({
      page,
    }) => {
      await newThemeAtQuietest(page)
      for (let i = 0; i < step; i++) await page.keyboard.press("ArrowRight")
      const wanted = await weights(page)
      await openTool(page, "Type", "Weights")
      for (const [i, name] of ["Normal", "Medium", "Strong"].entries()) {
        const group = page.getByRole("radiogroup", { name, exact: true })
        await expect(
          group.getByRole("radio", { name: wanted[i], exact: true }),
          `${name} at step ${step}`
        ).toBeChecked({ timeout: 2000 })
        // The extra option fits the panel.
        expect(
          await group.evaluate((el) => el.scrollWidth - el.clientWidth)
        ).toBeLessThanOrEqual(0)
      }
    })
  }

  test("Tone makes weights between the hundreds", async ({ page }) => {
    await newThemeAtQuietest(page)
    const seen = new Set(await weights(page))
    for (let step = 1; step <= 10; step++) {
      await page.keyboard.press("ArrowRight")
      for (const weight of await weights(page)) seen.add(weight)
    }
    expect([...seen]).toContain("450")
  })

  test("the card shadow, shared by both modes, resets in dark", async ({
    page,
  }) => {
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await setMode(page, "Dark")
    await openTool(page, "Shape", "Shadows")
    const card = preview(page).locator("[data-slot=card]").first()
    await page.getByRole("button", { name: "Card shadow", exact: true }).click()
    await page
      .getByRole("spinbutton", { name: "Card shadow Blur (px)" })
      .fill("40")
    await expect(card).toHaveCSS("box-shadow", /40px/)
    await page.getByRole("button", { name: "Reset Card shadow" }).click()
    await expect(card).not.toHaveCSS("box-shadow", /40px/)
  })

  test("the spring curve takes a preset, and Reset brings it back", async ({
    page,
  }) => {
    await page.goto(studio)
    await page.getByTestId("new-theme").click()
    await openTool(page, "Motion", "Easing")
    const spring = () =>
      preview(page).evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--motion-ease-spring")
      )
    const nova = await spring()
    await page.getByRole("button", { name: "Spring", exact: true }).click()
    await page.getByRole("combobox", { name: "Spring preset" }).click()
    await page.getByRole("option", { name: "Ease out" }).click()
    await expect.poll(spring).toBe("cubic-bezier(0, 0, 0.58, 1)")
    await page.getByRole("button", { name: "Reset Spring" }).click()
    await expect.poll(spring).toBe(nova)
  })

  test("the config takes every type, shape and motion setting", async ({
    page,
  }) => {
    await page.goto(studio)
    const result = await page.evaluate(
      async (lib) => {
        const { fresh } = await import("/src/draft.ts")
        const { themeConfig } = await import("/src/export.ts")
        const { msToCss } = await import("/src/motion.ts")
        const { parseConfig } = await import(/* @vite-ignore */ lib)
        const draft = structuredClone(fresh())
        // Another value for each: the text ones only have to differ.
        for (const token in draft.type)
          draft.type[token] = token.startsWith("typeface")
            ? '"Inter Variable", sans-serif'
            : token.startsWith("type-") && !token.endsWith("-leading")
              ? "3rem"
              : token.startsWith("weight")
                ? "300"
                : "2.5"
        for (const token in draft.shape)
          draft.shape[token] = /shadow|elevation/.test(token)
            ? "0 2px 4px 0 rgb(0 0 0 / 0.3)"
            : "1.25rem"
        for (const token in draft.motion)
          draft.motion[token] = token.includes("ease")
            ? "cubic-bezier(0.1, 0.2, 0.3, 0.4)"
            : token === "motion-exit-scale"
              ? "0.5"
              : msToCss(990)
        const config = parseConfig(themeConfig(draft, "All"))
        const written = ["shape", "space", "type", "motion", "components"]
          .flatMap((group) => Object.keys(config[group] ?? {}))
          .concat(Object.keys(config.elevation.light))
        const all = [draft.type, draft.shape, draft.motion].flatMap((values) =>
          Object.keys(values)
        )
        return { written: written.sort(), all: all.sort() }
      },
      `/@fs${join(__dirname, "../packages/ui/src/lib/config.ts")}`
    )
    expect(result.written).toEqual(result.all)
  })

  test("a config's Success and Warning change those two colours only", async ({
    page,
  }) => {
    await page.goto(studio)
    const ui = join(__dirname, "../packages/ui/src")
    const out = await page.evaluate(
      async ({ config, generate, nova }) => {
        const { fresh } = await import("/src/draft.ts")
        const { themeConfig } = await import("/src/export.ts")
        const { parseConfig } = await import(/* @vite-ignore */ config)
        const { generateThemeCss, readThemeCss } = await import(
          /* @vite-ignore */ generate
        )

        type Blocks = Record<string, Map<string, string>>
        const read = (value: unknown): Blocks =>
          readThemeCss(generateThemeCss(parseConfig(value), nova))
        /** What a config's CSS sets that an empty config's does not. */
        const base = read({ version: 1, name: "t" })
        const diff = (value: unknown) => {
          const css = read(value)
          return Object.fromEntries(
            ["light", "dark", "pins"].map((kind) => [
              kind,
              Object.fromEntries(
                [...css[kind]].filter(([k, v]) => base[kind].get(k) !== v)
              ),
            ])
          )
        }
        const file = (rest: object) => ({ version: 1, name: "t", ...rest })

        // Each colour edited in Studio in one mode, then through the file.
        const edits: Record<string, unknown> = {}
        for (const token of ["success", "warning", "severity-low"])
          for (const mode of ["light", "dark"] as const) {
            const draft = structuredClone(fresh())
            draft.theme[mode][token] = "oklch(0.6 0.2 300)"
            const exported = JSON.stringify(themeConfig(draft, "t"))
            edits[`${token} ${mode}`] = diff(JSON.parse(exported))
          }

        const colors = { success: "#111111", warning: "#222222" }
        return {
          edits,
          // Written by hand, with the defaults the example config has.
          byHand: diff(
            file({
              defaults: { mode: "system", density: "compact" },
              color: { light: { ...colors, "severity-low": "#333333" } },
            })
          ),
          pinned: diff(file({ system: { light: colors, dark: colors } })),
          // Before 0.4.0: an old colour name or a retired theme, anywhere.
          oldName: diff(
            file({ color: { light: { canvas: "#fafafa" }, dark: colors } })
          ),
          oldTheme: diff(file({ extends: "vega", color: { light: colors } })),
          oldRetired: diff(
            file({ color: { light: { ...colors, info: "#444444" } } })
          ),
        }
      },
      {
        config: `/@fs${ui}/lib/config.ts`,
        generate: `/@fs${ui}/lib/generate.ts`,
        nova: readFileSync(join(ui, "styles/themes/nova.css"), "utf8"),
      }
    )

    const only = (changes: object) => ({
      light: {},
      dark: {},
      pins: {},
      ...changes,
    })
    for (const token of ["success", "warning", "severity-low"])
      for (const mode of ["light", "dark"])
        expect(out.edits[`${token} ${mode}`], `${token} ${mode}`).toEqual(
          only({ [mode]: { [`--${token}`]: "oklch(0.6 0.2 300)" } })
        )
    const feedback = { "--success": "#111111", "--warning": "#222222" }
    expect(out.byHand).toEqual(
      only({ light: { ...feedback, "--severity-low": "#333333" } })
    )
    expect(out.pinned).toEqual(only({ pins: feedback, dark: feedback }))

    const severity = {
      "--severity-low": "#111111",
      "--severity-medium": "#222222",
    }
    expect(out.oldName).toEqual(
      only({ light: { "--background": "#fafafa" }, dark: severity })
    )
    expect(out.oldTheme).toEqual(only({ light: severity }))
    expect(out.oldRetired).toEqual(only({ light: severity }))
  })

  test("exported CSS starts with the theme format and the Glaze baseline", async ({
    page,
  }) => {
    await page.goto(studio)
    const ui = join(__dirname, "../packages/ui/src")
    const out = await page.evaluate(
      async ({ generate, nova }) => {
        const { fresh } = await import("/src/draft.ts")
        const { themeConfig, themeCss } = await import("/src/export.ts")
        const { glazeBaseline, parseConfig } = await import(
          /* @vite-ignore */ generate.config
        )
        const { generateThemeCss } = await import(
          /* @vite-ignore */ generate.css
        )
        const first = (css: string) => css.split("\n")[0]
        return {
          glazeBaseline,
          studio: first(themeCss(fresh(), "t")),
          odd: themeCss(fresh(), "a */ b {"),
          cli: first(
            generateThemeCss(parseConfig(themeConfig(fresh(), "t")), nova)
          ),
        }
      },
      {
        generate: {
          config: `/@fs${ui}/lib/config.ts`,
          css: `/@fs${ui}/lib/generate.ts`,
        },
        nova: readFileSync(join(ui, "styles/themes/nova.css"), "utf8"),
      }
    )
    expect(out.studio).toBe(
      `/* Glaze theme v1 · baseline @amit-kap/glaze ${out.glazeBaseline} */`
    )
    expect(out.studio).toBe(out.cli)
    // A name can't end its comment and spill into the CSS.
    expect(out.odd.replace(/\/\*[\s\S]*?\*\//g, "").trim()).toBe("")
  })

  test("a config's light chart colour leaves dark alone", async ({ page }) => {
    await page.goto(studio)
    const ui = join(__dirname, "../packages/ui/src")
    const out = await page.evaluate(
      async ({ config, generate, nova }) => {
        const { parseConfig } = await import(/* @vite-ignore */ config)
        const { generateThemeCss } = await import(/* @vite-ignore */ generate)
        const edited = "oklch(0.6 0.2 140)"
        const css = generateThemeCss(
          parseConfig({
            version: 1,
            name: "t",
            color: { light: { "chart-1": edited } },
          }),
          nova
        )
        const style = document.createElement("style")
        style.textContent = css
        document.head.append(style)
        const chart = (theme: string, className = "", inner = "") => {
          const outer = document.createElement("div")
          outer.dataset.theme = theme
          outer.className = className
          const el = document.createElement("div")
          el.className = inner
          outer.append(el)
          document.body.append(outer)
          const value = getComputedStyle(el).getPropertyValue("--chart-1")
          outer.remove()
          return value.trim()
        }
        return {
          edited,
          nova: chart("nova", "dark"),
          light: chart("t"),
          dark: chart("t", "dark"),
          darkArea: chart("t", "", "dark"),
        }
      },
      {
        config: `/@fs${ui}/lib/config.ts`,
        generate: `/@fs${ui}/lib/generate.ts`,
        nova: readFileSync(join(ui, "styles/themes/nova.css"), "utf8"),
      }
    )
    expect(out.light).toBe(out.edited)
    expect(out.nova).not.toBe(out.edited)
    expect(out.dark).toBe(out.nova)
    expect(out.darkArea).toBe(out.nova)
  })

  test("a theme saved with Nova's former text colors shows no change", async ({
    page,
  }) => {
    await page.goto(studio)
    await page.evaluate(async (key) => {
      const { fresh } = await import("/src/draft.ts")
      const { canonical } = await import("/src/theme.ts")
      // A saved theme holds every colour, so it kept the values Nova had then.
      const old = structuredClone(fresh())
      old.theme.light["muted-foreground"] = canonical("oklch(0.54 0 0)")
      old.theme.light.destructive = canonical("oklch(0.577 0.245 27.325)")
      localStorage.setItem(key, JSON.stringify(old))
      localStorage.setItem(
        "glaze-studio-library-v1",
        JSON.stringify([{ id: "old", name: "Old", savedAt: 1, data: old }])
      )
      localStorage.setItem(
        "glaze-studio-session-v1",
        JSON.stringify({ id: "old", name: "Old" })
      )
    }, draftKey)
    await page.goto(`${studio}#/edit`)
    await page.reload()
    await expect(page.getByTestId("studio-editor")).toBeVisible()
    // Nothing changed since the save, and nothing differs from Nova.
    await expect(
      page.getByTitle("0 settings changed since the last save")
    ).toBeVisible()
    const changes = await page.evaluate(async (key) => {
      const { countChanges } = await import("/src/theme.ts")
      return countChanges(JSON.parse(localStorage.getItem(key)!).theme)
    }, draftKey)
    expect(changes).toBe(0)
  })

  test("a theme saved with Nova's former dark charts takes the new ones", async ({
    page,
  }) => {
    await page.goto(studio)
    const out = await page.evaluate(async () => {
      const { fresh, sanitize } = await import("/src/draft.ts")
      const { canonical, chartFrom, countChanges, defaults } =
        await import("/src/theme.ts")
      const charts = [1, 2, 3, 4, 5].map((n) => `chart-${n}`)
      const former = [0.87, 0.556, 0.439, 0.371, 0.269].map((l) =>
        canonical(`oklch(${l} 0 0)`)
      )
      const nova = structuredClone(fresh())
      charts.forEach((token, i) => (nova.theme.dark[token] = former[i]!))
      const loaded = sanitize(nova)
      // A custom brand keeps the charts it makes.
      const brand = canonical("oklch(0.6 0.2 250)")
      const made = charts.map((token) => chartFrom("dark", token, brand))
      const custom = structuredClone(fresh())
      custom.theme.dark.brand = brand
      charts.forEach((token, i) => (custom.theme.dark[token] = made[i]!))
      const kept = sanitize(custom)
      return {
        nova: charts.map((token) => loaded.theme.dark[token]),
        current: charts.map((token) => defaults.dark[token]),
        changes: countChanges(loaded.theme),
        unlinked: loaded.unlinked.dark,
        made,
        kept: charts.map((token) => kept.theme.dark[token]),
        keptUnlinked: kept.unlinked.dark,
      }
    })
    expect(out.nova).toEqual(out.current)
    expect(out.changes).toBe(0)
    expect(out.unlinked).toEqual([])
    expect(out.kept).toEqual(out.made)
    expect(out.keptUnlinked).toEqual([])
  })

  test("resetting a Google body font forgets the weights it had", async ({
    page,
  }) => {
    await page.goto(studio)
    await page.evaluate(async (key) => {
      const { fresh } = await import("/src/draft.ts")
      const draft = structuredClone(fresh())
      draft.type["typeface-sans"] = '"Lobster", sans-serif'
      draft.dials.weights = [400]
      localStorage.setItem(key, JSON.stringify(draft))
    }, draftKey)
    await page.goto(`${studio}#/edit`)
    await page.reload()
    await openTool(page, "Type")
    await expect(page.getByRole("combobox", { name: "Body & UI" })).toHaveText(
      "Lobster"
    )
    await page.getByRole("button", { name: "Reset Body & UI" }).click()
    await expect
      .poll(async () => JSON.parse((await draft(page))!).dials.weights)
      .toBeNull()
  })
})
