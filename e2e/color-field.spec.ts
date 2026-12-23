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

  // Focused and edited, a long value scrolls as the browser does it left-to-right.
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
        return input.screenshot()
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
