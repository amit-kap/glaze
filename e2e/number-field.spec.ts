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

// The text being typed is in the DOM as written however it is drawn, so these
// compare pictures with the same input held to one direction.
test.describe("NumberField empty in right-to-left", () => {
  for (const [name, placeholder] of [
    ["a placeholder", "Mixed…"],
    ["a Hebrew placeholder", "מעורב…"],
    ["no placeholder", null],
  ] as const) {
    test(`draws a typed minus first, with ${name}`, async ({ page }) => {
      await page.goto(`${showcase}#/number-field/stories`)
      const mixed = page.locator('input[placeholder="Mixed"]')
      await expect(mixed).toHaveValue("")
      // Found by a mark of its own, as the placeholder is changed here.
      await mixed.evaluate((node) => (node.dataset.testid = "empty"))
      const input = page.getByTestId("empty")
      await input.evaluate(async (node: HTMLInputElement, placeholder) => {
        document.documentElement.dir = "rtl"
        if (placeholder === null) node.removeAttribute("placeholder")
        else node.placeholder = placeholder
        // One whole-pixel place, above the rest of the page.
        Object.assign(node.style, {
          position: "fixed",
          inset: "0 auto auto 0",
          width: "90px",
          height: "22px",
          background: "white",
          zIndex: "100",
        })
        await document.fonts.ready
      }, placeholder)

      // A field just changed may be captured half painted: take it until two
      // pictures in a row agree.
      const shot = async () => {
        let picture = await input.screenshot()
        await expect
          .poll(async () => {
            const before = picture
            picture = await input.screenshot()
            return picture.length > 200 && picture.equals(before)
          })
          .toBe(true)
        return picture.toString("base64")
      }
      const held = async (direction: "ltr" | "rtl" | "") => {
        await input.evaluate((node: HTMLElement, direction) => {
          node.style.direction = direction
        }, direction)
        const picture = await shot()
        await input.evaluate((node: HTMLElement) => {
          node.style.direction = ""
        })
        return picture
      }
      // As drawn is as `direction` draws it, which the other one does not.
      const drawnAs = async (direction: "ltr" | "rtl") => {
        const drawn = await held("")
        expect(drawn).toBe(await held(direction))
        expect(drawn).not.toBe(await held(direction === "ltr" ? "rtl" : "ltr"))
      }

      // The placeholder keeps the page's direction.
      if (placeholder !== null) await drawnAs("rtl")
      await input.focus()
      await input.pressSequentially("-12")
      await drawnAs("ltr")
      for (let i = 0; i < 3; i++) await input.press("Backspace")
      await expect(input).toHaveValue("")
      if (placeholder !== null) await drawnAs("rtl")
      await input.pressSequentially("-12")
      await drawnAs("ltr")
      await input.press("Enter")
      await expect(input).toHaveValue("-12")
      await drawnAs("ltr")
    })
  }
})

test.describe("NumberField empty, stepped", () => {
  const stories = async (page: Page) => {
    await page.goto(`${showcase}#/number-field/stories`)
    await expect(page.getByLabel("Drawn width")).toBeVisible()
  }
  /** Drags a field's label one pixel at a time, `by` pixels in all. */
  const scrub = async (page: Page, input: Locator, by: number) => {
    const label = page
      .locator('[data-slot="number-field"]')
      .filter({ has: input })
      .locator('[data-slot="number-field-label"]')
    await label.scrollIntoViewIfNeeded()
    const box = (await label.boundingBox())!
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let i = 1; i <= Math.abs(by); i++) {
      await page.mouse.move(x + i * Math.sign(by), y)
    }
    await page.mouse.up()
  }

  for (const [key, result] of [
    ["ArrowUp", "321"],
    ["ArrowDown", "319"],
    ["Shift+ArrowUp", "330"],
    ["Alt+ArrowUp", "320.1"],
  ] as const) {
    test(`${key} counts from stepFrom`, async ({ page }) => {
      await stories(page)
      const input = page.getByLabel("Drawn width")
      await expect(input).toHaveValue("")
      await expect(input).toHaveAttribute("placeholder", "Fill")
      await input.press(key)
      await expect(input).toHaveValue(result)
      const field = page.locator("[data-committed]").filter({ has: input })
      await expect(field).toHaveAttribute("data-committed", result)
    })
  }

  test("a step stops at min", async ({ page }) => {
    await stories(page)
    const input = page.getByLabel("Drawn height")
    await input.press("ArrowDown")
    await expect(input).toHaveValue("1")
  })

  for (const [name, by, result] of [
    ["right", 5, "325"],
    ["left", -5, "315"],
  ] as const) {
    test(`a scrub to the ${name} counts from stepFrom`, async ({ page }) => {
      await stories(page)
      const input = page.getByLabel("Drawn width")
      await scrub(page, input, by)
      await expect(input).toHaveValue(result)
    })
  }

  test("a field kept empty gives a delta for each step", async ({ page }) => {
    await stories(page)
    const input = page.getByLabel("Width of both")
    const widths = page.locator("output")
    await scrub(page, input, 5)
    await expect(widths).toHaveText("325, 205")
    await scrub(page, input, -3)
    await expect(widths).toHaveText("322, 202")
    await input.press("Shift+ArrowUp")
    await expect(widths).toHaveText("332, 212")
    await input.press("Alt+ArrowDown")
    await expect(widths).toHaveText("331.9, 211.9")
    // No stepFrom and no number to hold to `min`: the delta is the whole step.
    await input.press("ArrowDown")
    await expect(widths).toHaveText("330.9, 210.9")
    await expect(input).toHaveValue("")
  })

  test("without stepFrom an empty field counts from 0", async ({ page }) => {
    await stories(page)
    const input = page.locator('input[placeholder="Mixed"]')
    await input.press("ArrowUp")
    await expect(input).toHaveValue("1")
  })

  test("a field with a number gives how far it moved", async ({ page }) => {
    await stories(page)
    const input = page.getByLabel("Drawn width")
    const field = page.locator("[data-committed]").filter({ has: input })
    await input.press("Alt+ArrowUp")
    await input.press("Alt+ArrowUp")
    await expect(input).toHaveValue("320.2")
    await expect(field).toHaveAttribute("data-delta", "0.1")
    await input.press("Home")
    await expect(input).toHaveValue("1")
    await expect(field).toHaveAttribute("data-delta", "-319.2")
  })

  test("a step from typed text is to be set, not added", async ({ page }) => {
    await stories(page)
    const input = page.getByLabel("Drawn width")
    const field = page.locator("[data-committed]").filter({ has: input })
    await input.pressSequentially("5")
    await input.press("ArrowUp")
    await expect(input).toHaveValue("6")
    await expect(field).toHaveAttribute("data-committed", "6")
    await expect(field).not.toHaveAttribute("data-delta")
  })
})
