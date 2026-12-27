import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

/** Where the field, its swatch, its value and its end slot are drawn. */
const layout = (field: Locator) =>
  field.evaluate((node) => {
    const box = (slot: string) => {
      const part = node.querySelector(`[data-slot="${slot}"]`)
      if (!part) return null
      const { x, y, width, height } = part.getBoundingClientRect()
      return { x, y, width, height }
    }
    const { width, height } = node.getBoundingClientRect()
    return {
      field: { width, height },
      group: box("color-field-group")!,
      swatch: box("color-field-swatch")!,
      input: box("color-field-input")!,
      end: box("color-field-end"),
      opacity: box("color-field-opacity"),
    }
  })

test.describe("ColorField end slot", () => {
  for (const dir of ["ltr", "rtl"] as const) {
    for (const density of ["comfortable", "compact"]) {
      for (const size of ["xs", "md", "lg"]) {
        test(`${size}, ${density}, ${dir}: nothing else moves`, async ({
          page,
        }) => {
          const measure = async (query: string) => {
            await page.goto(`${showcase}#/color-field${query}`)
            const preview = page.getByTestId("playground-preview")
            const field = preview.locator('[data-slot="color-field"]')
            await expect(field).toBeVisible()
            await field.evaluate(
              (node, [dir, density, size]) => {
                const parent = node.parentElement!
                parent.dir = dir
                parent.dataset.density = density
                if (size !== "xs") parent.dataset.controlSize = size
              },
              [dir, density, size]
            )
            return layout(field)
          }
          const bare = await measure("")
          const used = await measure("?end=Default")
          expect(bare.end).toBeNull()

          expect(used.field).toEqual(bare.field)
          expect(used.group).toEqual(bare.group)
          expect(used.swatch).toEqual(bare.swatch)
          expect(used.opacity).toEqual(bare.opacity)
          // The value starts where it did; its box gives up the slot's room.
          const start = ({ x, width }: { x: number; width: number }) =>
            dir === "ltr" ? x : x + width
          expect(start(used.input)).toBeCloseTo(start(bare.input), 1)
          expect(used.input.width).toBeCloseTo(
            bare.input.width - used.end!.width,
            1
          )
          // The slot ends at the box's inner edge, inside its height.
          const end = used.end!
          const gap =
            dir === "ltr"
              ? used.group.x + used.group.width - (end.x + end.width)
              : end.x - used.group.x
          expect(gap).toBeCloseTo(1, 1)
          expect(end.height).toBeLessThanOrEqual(used.group.height)
        })
      }
    }
  }

  test("the slot is muted, describes the field and takes a long word", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/color-field?end=Default`)
    const preview = page.getByTestId("playground-preview")
    const input = preview.getByRole("textbox", {
      name: "Fill color",
      exact: true,
    })
    const end = preview.locator('[data-slot="color-field-end"]')
    await expect(end).toHaveText("Default")
    await expect(input).toHaveAccessibleDescription("Default")
    await expect(end).toHaveClass(/text-muted-foreground/)
    await expect(page.getByTestId("playground-code")).toContainText(
      'endAdornment="Default"'
    )

    await page.goto(
      `${showcase}#/color-field?end=Inherited+from+the+page+settings`
    )
    await expect(end).toHaveText("Inherited from the page settings")
    const long = await layout(preview.locator('[data-slot="color-field"]'))
    expect(long.end!.width).toBeLessThanOrEqual(long.group.width / 2)
    // The hex code is still all there.
    expect(
      await input.evaluate((node) => node.scrollWidth - node.clientWidth)
    ).toBe(0)
    tracked.expectNone()
  })

  test("a long value is clipped before the slot, not under it", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/color-field/stories`)
    const field = page.locator('[data-slot="color-field"]').filter({
      has: page.getByRole("textbox", { name: "Inherited variable" }),
    })
    await expect(field).toBeVisible()
    const { input, end, group } = await layout(field)
    expect(input.x + input.width).toBeLessThanOrEqual(end!.x + 0.5)
    expect(end!.x + end!.width).toBeLessThanOrEqual(group.x + group.width)
  })
})

// A CSS value reads left to right, also in a right-to-left field.
test.describe("ColorField long value in right-to-left", () => {
  const long = "var(--muted-foreground)"
  const open = async (page: Page, dir: "ltr" | "rtl") => {
    // A new document each time: a change of hash alone would keep the focus.
    await page.goto("about:blank")
    await page.goto(`${showcase}#/color-field/stories`)
    const input = page.getByRole("textbox", {
      name: "Inherited variable",
      exact: true,
    })
    await expect(input).toHaveValue(long)
    await page.evaluate(async (dir) => {
      document.documentElement.dir = dir
      await document.fonts.ready
    }, dir)
    // Too long for the box, or there is nothing to test.
    expect(
      await input.evaluate((node) => node.scrollWidth - node.clientWidth)
    ).toBeGreaterThan(0)
    return input
  }

  // Focused, clicked or edited, a long value looks the same as left-to-right.
  for (const state of [
    "unfocused",
    "focused",
    "clicked",
    "left after editing",
  ]) {
    test(`shows the same part as left-to-right, ${state}`, async ({ page }) => {
      const shot = async (dir: "ltr" | "rtl") => {
        const input = await open(page, dir)
        // The box lands on other fractions of a pixel in each direction, so
        // the input is drawn at one whole-pixel place to compare the two.
        await input.evaluate((node: HTMLElement) =>
          Object.assign(node.style, {
            position: "fixed",
            inset: "0 auto auto 0",
            width: "90px",
            height: "22px",
            background: "white",
            zIndex: "100",
          })
        )
        if (state === "focused") await input.focus()
        if (state === "clicked") await input.click({ position: { x: 7, y: 8 } })
        if (state === "left after editing") {
          await input.focus()
          await input.press("End")
          await input.blur()
        }
        // Without the focus, the start is what shows.
        if (state === "unfocused" || state === "left after editing") {
          expect(await input.evaluate((node) => node.scrollLeft)).toBe(0)
          await expect(input).toHaveCSS("direction", "ltr")
        }
        // Just moved, the field may be captured blank or half painted: take it
        // until two pictures in a row agree and are not blank (under 200 bytes).
        let picture = await input.screenshot()
        await expect
          .poll(async () => {
            const before = picture
            picture = await input.screenshot()
            return picture.length > 200 && picture.equals(before)
          })
          .toBe(true)
        return picture
      }
      const ltr = await shot("ltr")
      const rtl = await shot("rtl")
      await test.info().attach("ltr", { body: ltr, contentType: "image/png" })
      await test.info().attach("rtl", { body: rtl, contentType: "image/png" })
      expect(rtl.equals(ltr)).toBe(true)
    })
  }

  test("a value that fits stays on the right, also in a left-to-right part", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/color-field/stories`)
    const input = page.getByRole("textbox", {
      name: "Inherited colour",
      exact: true,
    })
    await expect(input).toHaveValue("FFFFFF")
    const align = () =>
      input.evaluate((node) => {
        const style = getComputedStyle(node)
        // `start` and `end` follow the input's own direction.
        const rtl = style.direction === "rtl"
        const side: Record<string, string> = {
          start: rtl ? "right" : "left",
          end: rtl ? "left" : "right",
        }
        return side[style.textAlign] ?? style.textAlign
      })
    expect(await align()).toBe("left")
    await page.evaluate(() => (document.documentElement.dir = "rtl"))
    expect(await align()).toBe("right")
    await input.evaluate((node) => {
      node.closest<HTMLElement>('[data-slot="color-field"]')!.dir = "ltr"
    })
    expect(await align()).toBe("left")
  })
})

// The keyboard focus selects all of a value; what shows of it is its start.
test.describe("ColorField long value focused with the keyboard", () => {
  const long = "var(--muted-foreground)"
  const open = async (page: Page, dir: "ltr" | "rtl") => {
    await page.goto(`${showcase}#/color-field/stories`)
    const input = page.getByRole("textbox", {
      name: "Inherited variable",
      exact: true,
    })
    await expect(input).toHaveValue(long)
    await page.evaluate(async (dir) => {
      document.documentElement.dir = dir
      await document.fonts.ready
    }, dir)
    // Too long for the box, or there is nothing to test.
    expect(
      await input.evaluate((node) => node.scrollWidth - node.clientWidth)
    ).toBeGreaterThan(0)
    return input
  }
  const state = (input: Locator) =>
    input.evaluate((node: HTMLInputElement) => ({
      scrolled: node.scrollLeft,
      selected: [node.selectionStart, node.selectionEnd],
    }))
  const start = { scrolled: 0, selected: [0, long.length] }

  for (const dir of ["ltr", "rtl"] as const) {
    test(`shows its start after Tab, ${dir}`, async ({ page }) => {
      const input = await open(page, dir)
      // The swatch is the tab stop before the text field.
      await input
        .locator("xpath=preceding-sibling::button")
        .evaluate((node: HTMLElement) => node.focus())
      await page.keyboard.press("Tab")
      await expect(input).toBeFocused()
      expect(await state(input)).toEqual(start)
    })

    // A dialog's focus trap wraps Tab round by calling `focus()`, and the
    // browser then scrolls to the caret, which a new value has at its end.
    test(`shows its start when Tab moves focus by script, ${dir}`, async ({
      page,
    }) => {
      const input = await open(page, dir)
      await input.evaluate((node) => {
        const stop = document.createElement("button")
        stop.textContent = "Last stop"
        stop.onkeydown = (event) => {
          if (event.key !== "Tab") return
          event.preventDefault()
          node.focus()
        }
        document.body.append(stop)
        stop.focus()
      })
      await page.keyboard.press("Tab")
      await expect(input).toBeFocused()
      expect(await state(input)).toEqual(start)
    })
  }

  test("a caret put there afterwards stays", async ({ page }) => {
    const input = await open(page, "ltr")
    await input.focus()
    await input.press("End")
    expect((await state(input)).scrolled).toBeGreaterThan(0)
    const end = await state(input)
    // A click in the focused field moves the caret, not the text.
    await input.click({ position: { x: 30, y: 8 } })
    const clicked = await state(input)
    expect(clicked.scrolled).toBe(end.scrolled)
    expect(clicked.selected[0]).toBe(clicked.selected[1])
    expect(clicked.selected[0]).toBeGreaterThan(0)
    expect(clicked.selected[0]).toBeLessThan(long.length)
  })
})

test.describe("ColorField colour written by name", () => {
  const cases = [
    { name: "red", hex: "FF0000", opacity: "100" },
    { name: "rebeccapurple", hex: "663399", opacity: "100" },
    { name: "transparent", hex: "000000", opacity: "0" },
  ]

  test("shows its code, swatch and opacity, and the picker opens on it", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    await page.goto(`${showcase}#/color-field/stories`)
    const fields = page.locator('[data-slot="color-field"]').filter({
      has: page.getByRole("textbox", { name: /^Named colour/ }),
    })
    await expect(fields).toHaveCount(cases.length)
    const value = fields.first().locator("xpath=following-sibling::output")
    const written = cases.map((c) => c.name).join(", ")

    for (const [index, { name, hex, opacity }] of cases.entries()) {
      const field = fields.nth(index)
      const label = `Named colour ${index + 1}`
      await expect(
        field.getByRole("textbox", { name: label, exact: true })
      ).toHaveValue(hex)
      await expect(
        field.getByRole("textbox", { name: `${label}: opacity` })
      ).toHaveValue(opacity)

      // The swatch paints the colour over its checkerboard.
      const swatch = field.locator('[data-slot="color-swatch"]')
      const rgb = hex.match(/../g)!.map((pair) => Number.parseInt(pair, 16))
      const alpha = opacity === "0" ? " / 0%" : ""
      expect(
        await swatch.evaluate((node) =>
          node.style.getPropertyValue("--checker-over")
        ),
        name
      ).toContain(`rgb(${rgb.join(" ")}${alpha})`)

      await field
        .getByRole("button", { name: /open the colour picker/ })
        .click()
      const picker = page.locator('[data-slot="color-picker"]')
      await expect(picker.getByRole("textbox", { name: "Hex" })).toHaveValue(
        `#${hex}`
      )
      await expect(
        picker.getByRole("textbox", { name: "Opacity" })
      ).toHaveValue(`${opacity}%`)
      // Through the picker's own fields and out again, changing nothing.
      await picker.getByRole("textbox", { name: "Hex" }).focus()
      await page.keyboard.press("Tab")
      await page.keyboard.press("Escape")
      await expect(picker).toBeHidden()
    }

    // Focusing and leaving the text field writes nothing either.
    for (let index = 0; index < cases.length; index++) {
      const input = fields.nth(index).locator('[data-slot="color-field-input"]')
      await input.focus()
      await input.blur()
    }
    await expect(value).toHaveText(written)
    tracked.expectNone()
  })
})

test.describe("ColorField picker width", () => {
  const formats = [
    { format: "hex", label: "HEX", value: "#0000FF" },
    { format: "rgb", label: "RGB", value: "#FFFFFF" },
    // The widest HSL takes: saturation 100.
    { format: "hsl", label: "HSL", value: "#FF0001" },
    // Three decimals of chroma, and one of hue.
    { format: "oklch", label: "OKLCH", value: "#0000FF" },
  ]

  const open = async (page: Page, query: string, value: string) => {
    // The eyedropper is Chromium's own; it takes room wherever it is.
    await page.addInitScript(() => {
      Object.assign(window, { EyeDropper: class {} })
    })
    await page.goto("about:blank")
    await page.goto(`${showcase}#/color-field${query}`)
    const preview = page.getByTestId("playground-preview")
    const input = preview.getByRole("textbox", {
      name: "Fill color",
      exact: true,
    })
    await input.fill(value)
    await input.press("Enter")
    await preview.getByRole("button", { name: /open the colour/ }).click()
    const popup = page.locator('[data-slot="popover-content"]')
    await expect(popup).toBeVisible()
    return popup
  }

  /** The width of the popup, and what does not fit in it. */
  const measure = (popup: Locator) =>
    popup.evaluate((node: HTMLElement) => {
      const context = document.createElement("canvas").getContext("2d")!
      const cut = [...node.querySelectorAll("input")]
        .filter((input) => input.type !== "range" && input.offsetWidth > 0)
        .filter((input) => {
          const style = getComputedStyle(input)
          context.font = `${style.fontSize} ${style.fontFamily}`
          // Chrome leaves the padding out of an input's clientWidth, so count it.
          const room =
            input.offsetWidth -
            parseFloat(style.borderLeftWidth) -
            parseFloat(style.borderRightWidth) -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight)
          return context.measureText(input.value).width > room
        })
        .map((input) => input.value)
      const box = node.getBoundingClientRect()
      const out = [...node.querySelectorAll("*")].filter((part) => {
        const { left, right, width } = part.getBoundingClientRect()
        return width > 0 && (left < box.left - 0.5 || right > box.right + 0.5)
      }).length
      return { width: node.offsetWidth, cut, out }
    })

  const fits = { width: 276, cut: [], out: 0 }

  for (const density of ["comfortable", "compact"]) {
    for (const dir of ["ltr", "rtl"]) {
      test(`stays as the format is changed inside, ${density}, ${dir}`, async ({
        page,
      }) => {
        const popup = await open(page, "", "#0000FF")
        await page.evaluate(
          ([dir, density]) => {
            document.documentElement.dir = dir
            document.documentElement.dataset.density = density
          },
          [dir, density]
        )
        const hex = popup.getByRole("textbox", { name: "Hex" })
        for (const { label, value } of [...formats.slice(1), formats[0]]) {
          // The colour is set in hex, then shown in the notation.
          await hex.fill(value)
          await hex.press("Enter")
          await popup.getByRole("combobox", { name: "Colour format" }).click()
          await page.getByRole("option", { name: label, exact: true }).click()
          await expect.poll(() => measure(popup), label).toEqual(fits)
          if (label === "HEX") break
          await popup.getByRole("combobox", { name: "Colour format" }).click()
          await page.getByRole("option", { name: "HEX", exact: true }).click()
        }
      })
    }
  }

  for (const { format, value } of formats) {
    test(`is the same when the field writes ${format}`, async ({ page }) => {
      const popup = await open(page, `?format=${format}`, value)
      await expect.poll(() => measure(popup)).toEqual(fits)
    })
  }

  test("is no wider than a narrow screen", async ({ page }) => {
    await page.setViewportSize({ width: 260, height: 700 })
    const popup = await open(page, "?format=oklch", "#0000FF")
    await expect
      .poll(() => popup.evaluate((node: HTMLElement) => node.offsetWidth))
      .toBeLessThanOrEqual(260)
  })
})
