import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { playgroundPages, trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

const parts = (page: Page) => ({
  preview: page.getByTestId("playground-preview"),
  controls: page.getByTestId("playground-controls"),
  code: page.getByTestId("playground-code").locator("pre"),
})

// A short set is radios in one track; a long one is chips.
async function choose(page: Page, control: string, option: string) {
  const set = parts(page).controls.locator(`[aria-label="${control}"]`)
  await set
    .getByRole("radio", { name: option, exact: true })
    .or(set.getByRole("button", { name: option, exact: true }))
    .click()
}

test.describe("Playground", () => {
  test("a control changes the preview, the code and the address", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto(`${showcase}#/button`)
    const { preview, controls, code } = parts(page)
    const button = preview.getByRole("button")
    await expect(button).toHaveText("Button")
    await expect(code).toHaveText("<Button>Button</Button>")

    await choose(page, "Variant", "outline")
    await choose(page, "Size", "lg")
    await controls.getByRole("textbox", { name: "Label" }).fill("Save")
    await expect(button).toHaveText("Save")
    await expect(button).toHaveClass(/border-border/)
    await expect(button).toHaveClass(/h-control-lg/)
    await expect(code).toHaveText(
      '<Button variant="outline" size="lg">Save</Button>'
    )
    await expect(page).toHaveURL(
      `${showcase}#/button?variant=outline&size=lg&label=Save`
    )
    await page.getByRole("button", { name: "Copy the code" }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '<Button variant="outline" size="lg">Save</Button>'
    )

    // An icon size shows the icon alone, named by the label.
    await controls.getByRole("switch", { name: "Icon only" }).click()
    await expect(
      controls.getByRole("switch", { name: "Icon", exact: true })
    ).not.toBeChecked()
    await expect(button).toHaveText("")
    await expect(button).toHaveAccessibleName("Save")
    await expect(code).toHaveText(
      /aria-label="Save">\s+<StarIcon \/>\s+<\/Button>/
    )

    await expect(code).toContainText('size="icon-lg"')
    // The chip that is on stays on.
    await choose(page, "Variant", "outline")
    await expect(
      controls.getByRole("button", { name: "outline" })
    ).toHaveAttribute("aria-pressed", "true")

    await controls.getByRole("switch", { name: "Loading" }).click()
    await expect(button).toBeDisabled()
    await expect(code).toContainText("<Spinner />")

    // The query is not part of the page.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Button")
    await expect(
      page
        .getByRole("navigation", { name: "Sections" })
        .locator("[aria-current=page]")
    ).toHaveText("Button")
    tracked.expectNone()
  })

  test("an address sets the controls, and Reset clears it", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(
      `${showcase}#/tabs?count=5&orientation=vertical&variant=line&label=Step+%7Bn%7D&size=huge`
    )
    const { preview, controls, code } = parts(page)
    await expect(preview.getByRole("tab")).toHaveCount(5)
    for (const n of [1, 2, 3, 4, 5])
      await expect(
        preview.getByRole("tab", { name: `Step ${n}`, exact: true })
      ).toBeVisible()
    await expect(preview.getByRole("tablist")).toHaveAttribute(
      "data-variant",
      "line"
    )
    // A value the control does not offer falls back to the default.
    await expect(preview.getByRole("tablist")).toHaveAttribute(
      "data-size",
      "default"
    )
    await expect(code).toContainText('orientation="vertical"')
    await expect(code).not.toContainText("size=")

    const count = controls.getByRole("group", { name: "Tabs" })
    await count.getByRole("button", { name: "More" }).click()
    await expect(preview.getByRole("tab")).toHaveCount(6)
    await count.getByRole("button", { name: "Fewer" }).click()
    await expect(preview.getByRole("tab")).toHaveCount(5)
    await controls.getByRole("switch", { name: "Icon" }).click()
    await expect(preview.getByRole("tab").first().locator("svg")).toBeVisible()
    await expect(code).toContainText("<StarIcon />")

    // Two tabs are the fewest.
    for (let n = 5; n > 2; n--)
      await count.getByRole("button", { name: "Fewer" }).click()
    await expect(preview.getByRole("tab")).toHaveCount(2)
    await expect(count.getByRole("button", { name: "Fewer" })).toBeDisabled()

    await controls.getByRole("button", { name: "Reset" }).click()
    await expect(page).toHaveURL(`${showcase}#/tabs`)
    await expect(preview.getByRole("tab")).toHaveCount(3)
    await expect(
      preview.getByRole("tab", { name: "Tab 3", exact: true })
    ).toBeVisible()
    await expect(code).not.toContainText("orientation")
    tracked.expectNone()
  })

  test("Typography takes its classes from the controls", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/typography?size=text-display&color=red`)
    const { preview, controls, code } = parts(page)
    const sample = preview.locator("p")
    await expect(sample).toHaveClass(/text-display/)
    await expect(sample).toHaveClass(/text-foreground/)

    await controls.getByRole("radio", { name: "Muted" }).click()
    await expect(sample).toHaveClass(/text-muted-foreground/)
    await expect(sample).toHaveClass(/text-display/)
    await expect(code).toHaveText(
      '<p className="text-display text-muted-foreground">The quick brown fox jumps over the lazy dog</p>'
    )
    await choose(page, "Max width", "Narrow")
    await choose(page, "Weight", "Strong")
    await expect(sample).toHaveCSS("max-width", "240px")
    await expect(sample).toHaveCSS("font-weight", "600")
    await expect(code).toContainText(
      "font-strong text-muted-foreground max-w-60"
    )
    await controls.getByRole("button", { name: "Reset" }).click()
    await expect(page).toHaveURL(`${showcase}#/typography`)
    // The specimens stay below.
    await expect(page.getByRole("region", { name: "Families" })).toBeVisible()
    tracked.expectNone()
  })

  test("the controls sit beside the preview, or under it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${showcase}#/button`)
    const { preview, controls } = parts(page)
    const beside = (await controls.boundingBox())!
    const frame = (await preview.boundingBox())!
    expect(beside.width).toBe(280)
    expect(beside.x).toBeGreaterThanOrEqual(frame.x + frame.width)
    expect(frame.height).toBeGreaterThanOrEqual(480)

    await page.setViewportSize({ width: 375, height: 800 })
    await expect
      .poll(async () => (await controls.boundingBox())!.y)
      .toBeGreaterThan(480)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(375)
  })

  test("the side panel cannot be hidden on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${showcase}#/button`)
    const panel = page.getByRole("navigation", { name: "Sections" })
    await expect(panel).toBeInViewport()
    await expect(
      page
        .getByTestId("top-bar")
        .getByRole("button", { name: "Toggle Sidebar" })
    ).toBeHidden()
    await page.keyboard.press("ControlOrMeta+b")
    await expect(panel).toBeInViewport()
    // The stories stay in Storybook.
    await expect(page.getByTestId("story-example")).toHaveCount(0)
  })

  test("a popup opens from the preview, and its pick stays", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    for (const [id, name] of [
      ["select", "Select"],
      ["combobox", "Combobox"],
    ]) {
      await page.goto(`${showcase}#/${id}`)
      // The page before stays up until this one has loaded.
      await expect(page).toHaveTitle(`${name} · Glaze`)
      const field = parts(page).preview.getByRole("combobox")
      await field.click()
      await page.getByRole("option", { name: "Banana" }).click()
      if (id === "select") await expect(field).toContainText("Banana")
      else await expect(field).toHaveValue("Banana")
    }
    tracked.expectNone()
  })

  test("controls that do nothing are left out", async ({ page }) => {
    await page.goto(`${showcase}#/slider`)
    const { preview, controls, code } = parts(page)
    const ticks = controls.getByRole("switch", { name: "Ticks" })
    await expect(ticks).toHaveCount(0)
    await choose(page, "Variant", "inset")
    await expect(controls.locator('[aria-label="Orientation"]')).toHaveCount(0)
    await choose(page, "Step", "25")
    await ticks.click()
    await expect(preview.locator("[data-slot=slider-ticks] i")).toHaveCount(5)
    await expect(code).toContainText("ticks")
  })

  test("Colors shows the contrast of what is picked", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/colors`)
    const { preview, code } = parts(page)
    const levels = preview.getByText(/^(AAA|AA|AA Large|Fail)$/)
    await expect(levels).toHaveCount(2)
    await expect(levels.first()).toHaveText("AAA")
    // Text filled with its own background's color cannot be read.
    await choose(page, "Background", "Primary")
    await choose(page, "Text", "On fill")
    await expect(levels.first()).toHaveText("AAA")
    await choose(page, "Text", "Main")
    await expect(levels.first()).toHaveText("Fail")
    await expect(code).toContainText('className="bg-primary text-foreground"')
    tracked.expectNone()
  })

  // How each overlay is opened from its preview, and what then shows.
  const overlays = [
    { id: "alert-dialog", trigger: "Show dialog", role: "alertdialog" },
    { id: "command?dialog=true", trigger: "Open command menu", role: "dialog" },
    { id: "context-menu", trigger: "Right-click here", role: "menu" },
    { id: "dialog", trigger: "Open dialog", role: "dialog" },
    { id: "drawer", trigger: "Open drawer", role: "dialog" },
    { id: "dropdown-menu", trigger: "Open menu", role: "menu" },
    { id: "popover", trigger: "Open popover", role: "dialog" },
    { id: "tooltip", trigger: "Hover me", role: null },
  ] as const

  for (const { id, trigger, role } of overlays) {
    test(`${id}: opens from the preview and closes`, async ({ page }) => {
      const tracked = trackErrors(page)
      await page.goto(`${showcase}#/${id}`)
      const target = parts(page).preview.getByText(trigger, { exact: true })
      const popup = role
        ? page.getByRole(role)
        : page.locator("[data-slot=tooltip-content]")
      await expect(target).toBeVisible()
      await expect(popup).toHaveCount(0)
      if (id === "context-menu") await target.click({ button: "right" })
      else if (id === "tooltip") await target.hover()
      else await target.click()
      await expect(popup).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(popup).toHaveCount(0)
      tracked.expectNone()
    })
  }

  test("side and align move the popup", async ({ page }) => {
    for (const [id, name] of [
      ["popover", "Popover"],
      ["dropdown-menu", "Dropdown Menu"],
      ["tooltip", "Tooltip"],
    ]) {
      await page.goto(`${showcase}#/${id}?side=right&align=end`)
      await expect(page).toHaveTitle(`${name} · Glaze`)
      const target = parts(page).preview.getByRole("button")
      if (id === "tooltip") await target.hover()
      else await target.click()
      const popup = page.locator(`[data-slot=${id}-content]`)
      await expect(popup).toHaveAttribute("data-side", "right")
      await expect(popup).toHaveAttribute("data-align", "end")
    }
  })

  test("a toast fires from the preview, once", async ({ page }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/toast?action=true`)
    await parts(page)
      .preview.getByRole("button", { name: "Show toast" })
      .click()
    const toast = page.locator("[data-slot=toast]")
    await expect(toast).toHaveCount(1)
    await expect(toast).toContainText("Event created")
    await expect(toast.getByRole("button", { name: "Undo" })).toBeVisible()
    await toast.locator('[aria-label="Close toast"]').click()
    await expect(toast).toHaveCount(0)
    tracked.expectNone()
  })

  test("the sidebar preview leaves the page's own side panel alone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${showcase}#/sidebar`)
    const { preview } = parts(page)
    const panel = page.getByRole("navigation", { name: "Sections" })
    const bar = preview.locator("[data-slot=sidebar][data-state]")
    const before = await panel.boundingBox()
    const frame = (await preview.boundingBox())!
    const inner = (await preview
      .locator("[data-slot=sidebar-container]")
      .boundingBox())!
    expect(inner.height).toBeGreaterThan(400)
    expect(inner.x).toBeGreaterThanOrEqual(frame.x)
    expect(inner.y).toBeGreaterThanOrEqual(frame.y)
    expect(inner.y + inner.height).toBeLessThanOrEqual(frame.y + frame.height)

    await page.keyboard.press("ControlOrMeta+b")
    await expect(bar).toHaveAttribute("data-state", "expanded")
    await preview.getByRole("button", { name: "Toggle Sidebar" }).click()
    await expect(bar).toHaveAttribute("data-state", "collapsed")
    await expect(panel).toBeInViewport()
    expect(await panel.boundingBox()).toEqual(before)
    expect(await page.evaluate(() => document.cookie)).not.toContain("sidebar")
  })

  test("a resizable handle drags and a scroll area scrolls", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/resizable`)
    const { preview } = parts(page)
    const first = preview.locator("[data-slot=resizable-panel]").first()
    const before = (await first.boundingBox())!.width
    const handle = (await preview
      .locator("[data-slot=resizable-handle]")
      .boundingBox())!
    await page.mouse.move(handle.x, handle.y + handle.height / 2)
    await page.mouse.down()
    await page.mouse.move(handle.x + 80, handle.y + handle.height / 2, {
      steps: 5,
    })
    await page.mouse.up()
    await expect
      .poll(async () => (await first.boundingBox())!.width)
      .toBeGreaterThan(before + 60)

    await page.goto(`${showcase}#/scroll-area`)
    const viewport = preview.locator("[data-slot=scroll-area-viewport]")
    await viewport.hover()
    await page.mouse.wheel(0, 200)
    await expect
      .poll(() => viewport.evaluate((node) => node.scrollTop))
      .toBeGreaterThan(0)
    tracked.expectNone()
  })

  test("the editor previews change only their own state", async ({ page }) => {
    const tracked = trackErrors(page)
    const theme = () =>
      page.evaluate(() => document.documentElement.getAttribute("style"))
    const { preview } = parts(page)

    await page.goto(`${showcase}#/color-picker`)
    const before = await theme()
    const hex = preview.getByRole("textbox", { name: "Hex" })
    const start = await hex.inputValue()
    await preview
      .getByRole("group", { name: "Saturation and brightness" })
      .click({ position: { x: 20, y: 20 } })
    await expect(hex).not.toHaveValue(start)
    expect(await theme()).toBe(before)

    await page.goto(`${showcase}#/gradient-editor`)
    const result = preview.getByTestId("gradient-result")
    const painted = await result.getAttribute("style")
    await preview.locator("[data-slot=gradient-editor-stop]").first().focus()
    await page.keyboard.press("Shift+ArrowRight")
    await expect(result).not.toHaveAttribute("style", painted!)

    await page.goto(`${showcase}#/font-picker`)
    await preview.getByRole("combobox", { name: "Font family" }).click()
    await page.getByRole("option", { name: "Verdana" }).click()
    await expect(preview.getByTestId("font-sample")).toHaveCSS(
      "font-family",
      /Verdana/
    )

    await page.goto(`${showcase}#/property-row`)
    await preview.getByRole("button", { name: "Remove shadow" }).first().click()
    await expect(preview.locator("[data-slot=property-row]")).toHaveCount(1)
    expect(await theme()).toBe(before)
    tracked.expectNone()
  })

  for (const id of playgroundPages) {
    test(`${id}: every control can be changed`, async ({ page }) => {
      const tracked = trackErrors(page)
      await page.goto(`${showcase}#/${id}`)
      const { preview, controls, code } = parts(page)
      await expect(
        preview.locator(":scope > *").filter({ visible: true }).first()
      ).toBeVisible()
      await expect(code).not.toBeEmpty()

      // By name: a change can add controls or take them away.
      const rows = controls.getByTestId("playground-control")
      const done = new Set<string>()
      for (;;) {
        const names = await rows
          .locator(":scope > span:first-child")
          .allTextContents()
        const name = names.find((each) => !done.has(each))
        if (name === undefined) break
        done.add(name)
        const row = rows.nth(names.indexOf(name))
        const before = page.url()
        const toggle = row.getByRole("switch")
        const text = row.getByRole("textbox")
        const more = row.getByRole("button", { name: "More" })
        if (await toggle.count()) await toggle.click()
        else if (await text.count()) await text.fill("Changed")
        else if (await more.count())
          await (
            (await more.isEnabled())
              ? more
              : row.getByRole("button", { name: "Fewer" })
          ).click()
        else
          await row
            .getByRole("radio", { checked: false })
            .or(row.getByRole("button", { pressed: false }))
            .first()
            .click()
        await expect(page, name).not.toHaveURL(before)
        await expect(code, name).not.toBeEmpty()
        await expect(
          preview.locator(":scope > *").filter({ visible: true }).first(),
          name
        ).toBeVisible()
      }
      expect(done.size).toBeGreaterThan(0)
      tracked.expectNone()
    })
  }
})

test("a component page has no line under its heading, and default-size controls", async ({
  page,
}) => {
  await page.goto(`${showcase}#/button`)
  const playground = page.getByTestId("playground")
  await expect(playground).toBeVisible()
  // nothing between the import line and the playground draws a line
  expect(
    await playground.evaluate((node) => {
      let lines = 0
      for (
        let el: Element | null = node;
        el?.tagName !== "MAIN";
        el = el!.parentElement
      )
        for (const part of [el!, el!.previousElementSibling])
          if (part && part !== node) {
            const style = getComputedStyle(part)
            lines += parseFloat(style.borderTopWidth)
            lines += parseFloat(style.borderBottomWidth)
          }
      return lines
    })
  ).toBe(0)

  // the default size is 32px
  const controls = page.getByTestId("playground-controls")
  for (const part of [
    controls.getByRole("button", { name: "Reset" }),
    controls.getByRole("button", { name: "outline" }),
    controls.getByRole("radiogroup", { name: "Size" }),
    controls.getByRole("textbox", { name: "Label" }),
  ])
    expect((await part.boundingBox())!.height).toBe(32)
})
