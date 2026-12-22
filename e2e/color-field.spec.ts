import { expect, test, type Locator } from "@playwright/test"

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
    const input = preview.getByRole("textbox", { name: "Fill color", exact: true })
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
    const field = page
      .locator('[data-slot="color-field"]')
      .filter({
        has: page.getByRole("textbox", { name: "Inherited variable" }),
      })
    await expect(field).toBeVisible()
    const { input, end, group } = await layout(field)
    expect(input.x + input.width).toBeLessThanOrEqual(end!.x + 0.5)
    expect(end!.x + end!.width).toBeLessThanOrEqual(group.x + group.width)
  })
})
