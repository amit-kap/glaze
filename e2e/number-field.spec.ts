import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// The keyboard focus selects all of a number; what shows of it is its start.
test.describe("NumberField long number focused", () => {
  const long = "123456789012345678"
  const visit = async (page: Page, dir: "ltr" | "rtl") => {
    await page.goto(`${showcase}#/number-field`)
    const input = page
      .getByTestId("playground-preview")
      .locator('[data-slot="number-field-input"]')
    await expect(input).toBeVisible()
    await page.evaluate(async (dir) => {
      document.documentElement.dir = dir
      await document.fonts.ready
    }, dir)
    return input
  }
  const open = async (page: Page, dir: "ltr" | "rtl") => {
    const input = await visit(page, dir)
    // Entered and left, as a number that was already there.
    await input.fill(long)
    await input.blur()
    // Too long for the box, or there is nothing to test.
    expect(
      await input.evaluate((node) => node.scrollWidth - node.clientWidth)
    ).toBeGreaterThan(0)
    return input
  }
  const state = (input: Locator) =>
    input.evaluate((node: HTMLInputElement) => ({
      scrolled: node.scrollLeft,
      selected: node.value.slice(node.selectionStart!, node.selectionEnd!),
      value: node.value,
    }))
  const shownFromStart = async (input: Locator) => {
    await expect(input).toBeFocused()
    const { scrolled, selected, value } = await state(input)
    expect(value.length).toBeGreaterThan(10)
    expect(selected).toBe(value)
    // Scrolled to 0 is the start only when the number reads left to right.
    await expect(input).toHaveCSS("direction", "ltr")
    expect(scrolled).toBe(0)
  }

  for (const dir of ["ltr", "rtl"] as const) {
    test(`shows its start after a script focuses it, ${dir}`, async ({
      page,
    }) => {
      const input = await open(page, dir)
      await input.evaluate((node: HTMLElement) => node.focus())
      await shownFromStart(input)
    })

    // A dialog's focus trap wraps Tab round by calling `focus()`.
    test(`shows its start when Tab moves focus by script, ${dir}`, async ({
      page,
    }) => {
      const input = await open(page, dir)
      await input.evaluate((node: HTMLElement) => {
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
      await shownFromStart(input)
    })

    test(`shows its start without focus, ${dir}`, async ({ page }) => {
      const input = await open(page, dir)
      await expect(input).not.toBeFocused()
      await expect(input).toHaveCSS("direction", "ltr")
      expect((await state(input)).scrolled).toBe(0)
    })
  }

  // The number reads left to right, but stays on the field's starting side.
  test("a number that fits stays on the right in right-to-left", async ({
    page,
  }) => {
    const input = await visit(page, "rtl")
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
    expect(await align()).toBe("right")
    await input.evaluate((node) => {
      node.closest<HTMLElement>('[data-slot="number-field"]')!.dir = "ltr"
    })
    expect(await align()).toBe("left")
  })
})
