import { expect, test, type Page } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`
const sizes = ["xs", "default", "lg"] as const
const heights = {
  comfortable: { xs: 24, default: 32, lg: 40 },
  compact: { xs: 24, default: 28, lg: 36 },
}

// A Combobox takes `size` like Select: its field, and the chips box, are as
// high as a Select trigger at every size and density, and the chips fit inside.
async function measure(page: Page, size: (typeof sizes)[number]) {
  return page.getByTestId(`sizes-${size}`).evaluate((row) => {
    const h = (el: Element | null) => el!.getBoundingClientRect().height
    const trigger = row.querySelector('[data-slot="select-trigger"]')
    const input = row.querySelector('[data-slot="input-group"]')
    const chips = [...row.querySelectorAll('[data-slot="combobox-chips"]')]
    const chip = chips[0].querySelector('[data-slot="combobox-chip"]')!
    const box = chips[0].getBoundingClientRect()
    const rect = chip.getBoundingClientRect()
    return {
      select: h(trigger),
      input: h(input),
      chipsOne: h(chips[0]),
      chipsNone: h(chips[1]),
      chipsMany: h(chips[2]),
      // The chip, and its remove button, lie inside the box and on one line.
      chipInside: rect.top >= box.top && rect.bottom <= box.bottom,
      removeInside: (() => {
        const r = chip
          .querySelector('[data-slot="combobox-chip-remove"]')!
          .getBoundingClientRect()
        return r.top >= box.top && r.bottom <= box.bottom
      })(),
      inputText: h(chips[1].querySelector("input")),
    }
  })
}

for (const density of ["comfortable", "compact"] as const) {
  test(`Combobox is as high as Select at every size, ${density}`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/combobox/stories`)
    await page.evaluate(
      (d) => document.documentElement.setAttribute("data-density", d),
      density
    )
    await expect(page.getByTestId("sizes-xs")).toBeVisible()
    for (const size of sizes) {
      const want = heights[density][size]
      const got = await measure(page, size)
      expect(got.select, `select ${size}`).toBe(want)
      expect(got.input, `input ${size}`).toBe(want)
      expect(got.chipsOne, `one chip ${size}`).toBe(want)
      expect(got.chipsNone, `no chips ${size}`).toBe(want)
      expect(got.chipInside, `chip inside ${size}`).toBe(true)
      expect(got.removeInside, `remove inside ${size}`).toBe(true)
      // Wrapped chips make the field taller.
      expect(got.chipsMany, `wrapped ${size}`).toBeGreaterThan(want)
    }
  })
}

test("Combobox text entry is 16px on touch at every size", async ({
  browser,
}) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto(`${showcase}#/combobox/stories`)
  await expect(page.getByTestId("sizes-xs")).toBeVisible()
  for (const size of sizes) {
    const fonts = await page
      .getByTestId(`sizes-${size}`)
      .evaluate((row) => [
        ...[
          row.querySelector('[data-slot="input-group"] input')!,
          ...row.querySelectorAll('[data-slot="combobox-chip-input"]'),
        ].map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
      ])
    for (const font of fonts) expect(font, size).toBeGreaterThanOrEqual(16)
  }
  await context.close()
})

// At every width from all chips on one line down to one chip a line, the empty
// text entry stays on the last chip's line, so no blank row shows under them.
for (const density of ["comfortable", "compact"] as const) {
  test(`Combobox chips leave no blank row, ${density}`, async ({ page }) => {
    await page.goto(`${showcase}#/combobox/stories`)
    await page.evaluate(
      (d) => document.documentElement.setAttribute("data-density", d),
      density
    )
    await expect(page.getByTestId("sizes-xs")).toBeVisible()
    for (const size of sizes) {
      const row = page.getByTestId(`sizes-${size}`)
      const result = await row.evaluate((el) => {
        const boxes = [
          ...el.querySelectorAll<HTMLElement>('[data-slot="combobox-chips"]'),
        ]
        const box = boxes[2]
        const input = box.querySelector("input")!
        const chips = [...box.querySelectorAll('[data-slot="combobox-chip"]')]
        const blank: number[] = []
        const outside: number[] = []
        const lines = new Set<number>()
        box.style.flex = "none"
        for (let width = 420; width >= 120; width--) {
          box.style.width = `${width}px`
          const last = chips.at(-1)!.getBoundingClientRect()
          const entry = input.getBoundingClientRect()
          const frame = box.getBoundingClientRect()
          const middle = (entry.top + entry.bottom) / 2
          if (middle > last.bottom) blank.push(width)
          if (entry.right > frame.right) outside.push(width)
          lines.add(
            new Set(chips.map((c) => c.getBoundingClientRect().top)).size
          )
        }
        return { blank, outside, chips: chips.length, lines: lines.size }
      })
      // The widths tried do wrap the chips in more than one way.
      expect(result.chips, size).toBeGreaterThan(1)
      expect(result.lines, size).toBeGreaterThan(1)
      expect(result.blank, `blank row ${size}`).toEqual([])
      expect(result.outside, `entry outside ${size}`).toEqual([])
    }
  })
}

test("Combobox chips entry makes room for what is typed", async ({ page }) => {
  await page.goto(`${showcase}#/combobox/stories`)
  for (const size of sizes) {
    const box = page
      .getByTestId(`sizes-${size}`)
      .locator('[data-slot="combobox-chips"]')
      .nth(2)
    // As narrow as the chips allow, so the empty entry has almost no width.
    await box.evaluate((el) => {
      el.style.flex = "none"
      const last = [...el.querySelectorAll('[data-slot="combobox-chip"]')].at(
        -1
      )!
      const height = el.getBoundingClientRect().height
      let width = 420
      const top = () => last.getBoundingClientRect().top
      el.style.width = `${width}px`
      const start = top()
      while (top() === start && width > 120) el.style.width = `${--width}px`
      el.style.width = `${width + 1}px`
      return height
    })
    // A click on the box still reaches it.
    await box.click({ position: { x: 3, y: 3 } })
    const input = box.locator("input")
    await expect(input).toBeFocused()
    await page.keyboard.type("framework name")
    const room = await input.evaluate((el: HTMLInputElement) => ({
      hidden: el.scrollWidth - el.clientWidth,
      width: el.clientWidth,
    }))
    expect(room.hidden, size).toBeLessThanOrEqual(1)
    expect(room.width, size).toBeGreaterThan(60)
    await page.keyboard.press("Escape")
  }
})

// The field's icons follow its text: caption at `xs`, body above. The Sizes row
// shows the clear button, so its chevron is hidden and read as a computed width.
for (const density of ["comfortable", "compact"] as const) {
  test(`Combobox icons are the size of Select's chevron, ${density}`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/combobox/stories`)
    await page.evaluate(
      (d) => document.documentElement.setAttribute("data-density", d),
      density
    )
    await expect(page.getByTestId("sizes-xs")).toBeVisible()
    for (const size of sizes) {
      const want = size === "xs" ? "12px" : "16px"
      const got = await page.getByTestId(`sizes-${size}`).evaluate((row) => {
        const w = (selector: string) =>
          getComputedStyle(row.querySelector(selector)!).width
        return {
          select: w('[data-slot="select-icon"] svg'),
          chevron: w('[data-slot="input-group"] .lucide-chevron-down'),
          clear: w('[data-slot="combobox-clear"] svg'),
        }
      })
      expect(got, size).toEqual({ select: want, chevron: want, clear: want })
    }
  })
}
