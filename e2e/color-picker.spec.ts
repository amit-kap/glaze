import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

const stories = async (page: Page) => {
  // A stand-in for Chromium's eyedropper, which needs a real screen. It gives
  // a translucent colour, which the real one never does.
  await page.addInitScript(() => {
    Object.assign(window, {
      EyeDropper: class {
        open = async () => ({ sRGBHex: "#00ff0080" })
      },
    })
  })
  // A new document each time: a change of hash alone would keep the state.
  await page.goto("about:blank")
  await page.goto(`${showcase}#/color-picker/stories`)
}

/** The story's picker, around a translucent value, and what it reported. */
const hidden = async (page: Page) => {
  await stories(page)
  const picker = page.locator('[data-slot="color-picker"]').filter({
    has: page.getByRole("button", { name: "#E7000B80" }),
  })
  const value = picker.locator("xpath=following-sibling::p/code")
  await expect(picker).toBeVisible()
  return { picker, value }
}

const chooseFormat = async (page: Page, picker: Locator, name: string) => {
  await picker.getByRole("combobox", { name: "Colour format" }).click()
  await page.getByRole("option", { name, exact: true }).click()
}

const type = async (picker: Locator, name: string, text: string) => {
  const field = picker.getByRole("textbox", { name, exact: true })
  await field.fill(text)
  await field.press("Enter")
}

const routes: [
  string,
  (page: Page, picker: Locator) => Promise<void>,
  RegExp,
][] = [
  ["the hex field", (_, picker) => type(picker, "Hex", "#FF0000"), /^#FF0000$/],
  [
    "the hex field, with a code that has an alpha",
    (_, picker) => type(picker, "Hex", "#FF000040"),
    /^#FF0000$/,
  ],
  [
    "the hex field, with the code it shows",
    async (_, picker) => {
      const field = picker.getByRole("textbox", { name: "Hex" })
      await field.fill("")
      await field.fill("#6B97FF")
      await field.press("Enter")
    },
    /^#6B97FF$/,
  ],
  [
    "the area",
    (_, picker) =>
      picker
        .getByRole("group", { name: "Saturation and brightness" })
        .click({ position: { x: 20, y: 20 } }),
    /^#[0-9A-F]{6}$/,
  ],
  [
    "the area's arrow keys",
    (_, picker) =>
      picker
        .getByRole("group", { name: "Saturation and brightness" })
        .press("ArrowDown"),
    /^#[0-9A-F]{6}$/,
  ],
  [
    "the hue slider",
    (_, picker) =>
      picker.getByRole("slider", { name: "Hue" }).press("ArrowRight"),
    /^#[0-9A-F]{6}$/,
  ],
  [
    "the eyedropper",
    (_, picker) =>
      picker
        .getByRole("button", { name: "Pick a colour from the screen" })
        .click(),
    /^#00FF00$/,
  ],
  [
    "a translucent swatch",
    (_, picker) => picker.getByRole("button", { name: "#E7000B80" }).click(),
    /^#E7000B$/,
  ],
  [
    "the swatch of the colour shown",
    (_, picker) => picker.getByRole("button", { name: "#6B97FF" }).click(),
    /^#6B97FF$/,
  ],
  [
    "a change of format",
    (page, picker) => chooseFormat(page, picker, "RGB"),
    /^rgb\(107 151 255\)$/,
  ],
  ...(
    [
      ["RGB", "R", /^rgb\(10 151 255\)$/],
      ["HSL", "H", /^hsl\(10 100% 71%\)$/],
      ["OKLCH", "H", /^oklch\([\d.]+% [\d.]+ [\d.]+\)$/],
    ] as const
  ).map(([format, channel, out]): (typeof routes)[number] => [
    `a ${format} channel field`,
    async (page, picker) => {
      await chooseFormat(page, picker, format)
      await type(picker, channel, "10")
    },
    out,
  ]),
]

test.describe("ColorPicker without opacity", () => {
  test("has no opacity to set and shows a translucent value opaque", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const { picker, value } = await hidden(page)
    await expect(picker.getByRole("slider")).toHaveCount(1)
    await expect(picker.getByRole("slider", { name: "Hue" })).toBeVisible()
    await expect(picker.getByRole("textbox", { name: "Opacity" })).toHaveCount(
      0
    )
    await expect(picker.getByRole("textbox", { name: "Hex" })).toHaveValue(
      "#6B97FF"
    )
    for (const slot of ["color-picker-preview", "color-picker-thumb"]) {
      const paint = await picker
        .locator(`[data-slot="${slot}"]`)
        .evaluate((node: HTMLElement) => node.getAttribute("style"))
      expect(paint, slot).toContain("107")
      expect(paint, slot).not.toContain("0.50")
    }
    await expect(
      picker.getByRole("button", { name: "#6B97FF" })
    ).toHaveAttribute("aria-pressed", "true")

    // The hue slider is level with the preview, and the hex field has the row.
    const box = async (locator: Locator) => (await locator.boundingBox())!
    const middle = async (locator: Locator) => {
      const { y, height } = await box(locator)
      return y + height / 2
    }
    const preview = picker.locator('[data-slot="color-picker-preview"]')
    const track = picker.locator('[data-slot="slider-track"]')
    expect(await middle(track)).toBeCloseTo(await middle(preview), 0)
    const area = picker.getByRole("group", {
      name: "Saturation and brightness",
    })
    const hex = picker.getByRole("textbox", { name: "Hex" })
    expect((await box(hex)).width).toBeCloseTo((await box(area)).width, 0)

    await chooseFormat(page, picker, "RGB")
    const widths = await Promise.all(
      ["R", "G", "B"].map(
        async (name) =>
          (await box(picker.getByRole("textbox", { name, exact: true }))).width
      )
    )
    expect(widths[1]).toBeCloseTo(widths[0], 0)
    expect(widths[2]).toBeCloseTo(widths[0], 0)
    await expect(value).toHaveText("rgb(107 151 255)")
    tracked.expectNone()
  })

  test("reports nothing until something is changed", async ({ page }) => {
    const { picker, value } = await hidden(page)
    await picker.getByRole("textbox", { name: "Hex" }).focus()
    await page.keyboard.press("Tab")
    await expect(value).toHaveText("#6B97FF80")
    await expect(value).not.toHaveAttribute("data-alpha")
  })

  for (const [name, change, out] of routes) {
    test(`is opaque through ${name}`, async ({ page }) => {
      const tracked = trackErrors(page)
      const { picker, value } = await hidden(page)
      await change(page, picker)
      await expect(value).toHaveText(out)
      await expect(value).toHaveAttribute("data-alpha", "1")
      tracked.expectNone()
    })
  }

  test("keeps the hue through a grey", async ({ page }) => {
    const tracked = trackErrors(page)
    const { picker, value } = await hidden(page)
    const hue = picker.getByRole("slider", { name: "Hue" })
    const before = await hue.getAttribute("aria-valuenow")
    await type(picker, "Hex", "#808080")
    await expect(value).toHaveText("#808080")
    await expect(hue).toHaveAttribute("aria-valuenow", before!)
    tracked.expectNone()
  })

  test("is off by default", async ({ page }) => {
    await stories(page)
    const picker = page.locator('[data-slot="color-picker"]').first()
    await expect(picker.getByRole("slider", { name: "Opacity" })).toBeVisible()
    await expect(picker.getByRole("textbox", { name: "Opacity" })).toBeVisible()
  })
})

test.describe("ColorField without opacity", () => {
  /** The playground's field, holding a translucent value, its opacity then hidden. */
  const translucent = async (page: Page) => {
    await page.goto("about:blank")
    await page.goto(`${showcase}#/color-field`)
    const preview = page.getByTestId("playground-preview")
    const opacity = preview.getByRole("textbox", {
      name: "Fill color: opacity",
    })
    await opacity.fill("50")
    await opacity.press("Enter")
    const value = preview.locator("output")
    await expect(value).toHaveText("#0C8CE980")
    await page
      .getByTestId("playground-controls")
      .getByRole("switch", { name: "Opacity" })
      .click()
    await expect(opacity).toHaveCount(0)
    const input = preview.getByRole("textbox", {
      name: "Fill color",
      exact: true,
    })
    const open = preview.getByRole("button", { name: /open the colour/ })
    const picker = page.locator('[data-slot="color-picker"]')
    return { preview, value, input, open, picker }
  }

  test("shows it opaque and reports nothing on opening and closing", async ({
    page,
  }) => {
    const tracked = trackErrors(page)
    const { preview, value, input, open, picker } = await translucent(page)
    await expect(input).toHaveValue("0C8CE9")
    const swatch = preview.locator('[data-slot="color-swatch"]')
    expect(
      await swatch.evaluate((node) =>
        node.style.getPropertyValue("--checker-over")
      )
    ).not.toContain("/")

    await input.focus()
    await input.blur()
    await open.click()
    await expect(picker).toBeVisible()
    await expect(picker.getByRole("slider")).toHaveCount(1)
    await expect(picker.getByRole("textbox", { name: "Opacity" })).toHaveCount(
      0
    )
    await page.keyboard.press("Escape")
    await expect(picker).toBeHidden()
    await expect(value).toHaveText("#0C8CE980")
    tracked.expectNone()
  })

  for (const code of ["FF0000", "0C8CE9"]) {
    test(`a typed code is opaque: ${code}`, async ({ page }) => {
      const { value, input } = await translucent(page)
      await input.fill("")
      await input.fill(code)
      await input.press("Enter")
      await expect(value).toHaveText(`#${code}`)
    })
  }

  test("a pick is opaque", async ({ page }) => {
    const tracked = trackErrors(page)
    const { value, open, picker } = await translucent(page)
    await open.click()
    await picker.getByRole("slider", { name: "Hue" }).press("ArrowRight")
    await expect(value).toHaveText(/^#[0-9A-F]{6}$/)
    tracked.expectNone()
  })
})

test.describe("ColorPicker in right-to-left", () => {
  /** The hue of the screen pixel at a point, in degrees. */
  const hueAt = async (page: Page, x: number, y: number) => {
    const shot = await page.screenshot({ clip: { x, y, width: 1, height: 1 } })
    return page.evaluate(async (data) => {
      const blob = await (await fetch(`data:image/png;base64,${data}`)).blob()
      const context = new OffscreenCanvas(1, 1).getContext("2d")!
      context.drawImage(await createImageBitmap(blob), 0, 0)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      const max = Math.max(r, g, b)
      const d = max - Math.min(r, g, b)
      const h =
        max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d
      return (h * 60 + 360) % 360
    }, shot.toString("base64"))
  }

  for (const provider of [true, false]) {
    test(`runs a color left to right, ${provider ? "with" : "without"} a DirectionProvider`, async ({
      page,
    }) => {
      const tracked = trackErrors(page)
      await stories(page)
      // The select's popup is drawn in the body, outside the story's `dir`.
      await page.evaluate(() => (document.documentElement.dir = "rtl"))
      const picker = provider
        ? page.locator('[dir="rtl"] > [data-slot="color-picker"]')
        : page.locator('[data-slot="color-picker"]').first()
      await picker.scrollIntoViewIfNeeded()
      if (!provider) await chooseFormat(page, picker, "RGB")

      const box = async (locator: Locator) => (await locator.boundingBox())!

      for (const [index, name, max] of [
        [0, "Hue", 360],
        [1, "Opacity", 100],
      ] as const) {
        const slider = picker.getByRole("slider", { name })
        const track = picker.locator('[data-slot="slider-track"]').nth(index)
        const thumb = picker.locator('[data-slot="slider-thumb"]').nth(index)
        for (const at of [0.2, 0.8]) {
          const { x, y, width, height } = await box(track)
          await page.mouse.click(x + width * at, y + height / 2)
          const handle = await box(thumb)
          const middle = handle.x + handle.width / 2
          expect(Math.abs(middle - x - width * at)).toBeLessThan(2)
          const value = Number(await slider.getAttribute("aria-valuenow"))
          expect(Math.abs(value / max - at)).toBeLessThan(0.05)
          if (name !== "Hue") continue
          await thumb.evaluate((el: HTMLElement) => (el.style.opacity = "0"))
          // A thumb stops half its width short of each end of the track.
          const under = await hueAt(page, middle, y + height / 2)
          expect(Math.abs(under - value)).toBeLessThan(12)
          await thumb.evaluate((el: HTMLElement) => (el.style.opacity = ""))
        }
        const before = await box(thumb)
        const value = Number(await slider.getAttribute("aria-valuenow"))
        for (let i = 0; i < 5; i++) await slider.press("ArrowRight")
        await expect(slider).toHaveAttribute("aria-valuenow", `${value + 5}`)
        expect((await box(thumb)).x).toBeGreaterThan(before.x)
      }

      const xs = []
      for (const name of ["R", "G", "B", "Opacity"])
        xs.push(
          (await box(picker.getByRole("textbox", { name, exact: true }))).x
        )
      expect(xs).toEqual([...xs].sort((a, b) => a - b))

      // The rest of the picker still follows the page.
      await picker.getByRole("combobox", { name: "Colour format" }).click()
      await expect(page.getByRole("listbox")).toHaveCSS("direction", "rtl")
      tracked.expectNone()
    })
  }
})
