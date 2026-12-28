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

test.describe("NumberField measured", () => {
  const open = async (page: Page, name: string) => {
    await page.goto(`${showcase}#/number-field/stories`)
    const input = page.getByLabel(name)
    await expect(input).toBeVisible()
    const field = page.locator("[data-calls]").filter({ has: input })
    return { input, field }
  }
  /** Types over the whole number, as a user does after a click or Tab. */
  const type = async (input: Locator, text: string) => {
    await input.focus()
    await input.pressSequentially(text)
  }
  const paste = (input: Locator, text: string) =>
    input.evaluate((node, text) => {
      const clipboardData = new DataTransfer()
      clipboardData.setData("text/plain", text)
      node.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData,
          bubbles: true,
          cancelable: true,
        })
      )
    }, text)
  const enter = (input: Locator) => input.press("Enter")
  const leave = (input: Locator) => input.press("Tab")

  for (const [how, finish] of [
    ["Enter", enter],
    ["leaving", leave],
  ] as const) {
    test(`reports the number typed again, once, on ${how}`, async ({
      page,
    }) => {
      const { input, field } = await open(page, "Fill width")
      await type(input, "320")
      await finish(input)
      await expect(field).toHaveAttribute("data-calls", "type:320 commit:320")
      // Now set: the next visit is as in any field.
      await expect(field).not.toContainText("Fill")
      await type(input, "320")
      await finish(input)
      await expect(field).toHaveAttribute(
        "data-calls",
        "type:320 commit:320 commit:320"
      )
    })
  }

  test("counts typing another number and then the same one", async ({
    page,
  }) => {
    const { input, field } = await open(page, "Fill width")
    await type(input, "5")
    await input.selectText()
    await input.pressSequentially("320")
    await enter(input)
    await expect(field).toHaveAttribute("data-calls", "type:320 commit:320")
  })

  test("counts a pasted number", async ({ page }) => {
    const { input, field } = await open(page, "Fill width")
    await input.focus()
    await paste(input, "320")
    await enter(input)
    await expect(field).toHaveAttribute("data-calls", "type:320 commit:320")
  })

  test("reports a number that differs once", async ({ page }) => {
    const { input, field } = await open(page, "Fill width")
    await type(input, "200")
    await enter(input)
    await expect(field).toHaveAttribute("data-calls", "type:200 commit:200")
  })

  test("reports the shown number for text rounded to it", async ({ page }) => {
    const { input, field } = await open(page, "Hug height")
    await expect(input).toHaveValue("120.46")
    await type(input, "120.46")
    await enter(input)
    await expect(field).toHaveAttribute(
      "data-calls",
      "type:120.46 commit:120.46"
    )
  })

  test("reports the shown number for text clamped to it", async ({ page }) => {
    const { input, field } = await open(page, "Drawn opacity")
    await type(input, "500")
    await enter(input)
    await expect(input).toHaveValue("100")
    await expect(field).toHaveAttribute("data-calls", "type:100 commit:100")
  })

  for (const [name, edit] of [
    ["no edit and Enter", async (input: Locator) => enter(input)],
    ["no edit and leaving", async (input: Locator) => leave(input)],
    [
      "Escape",
      async (input: Locator) => {
        await input.pressSequentially("320")
        await input.press("Escape")
        await input.focus()
        await leave(input)
      },
    ],
    [
      "an emptied field",
      async (input: Locator) => {
        await input.press("Backspace")
        await leave(input)
      },
    ],
    [
      "letters",
      async (input: Locator) => {
        await input.pressSequentially("abc")
        await enter(input)
      },
    ],
    [
      "a sign alone",
      async (input: Locator) => {
        await input.pressSequentially("-")
        await enter(input)
      },
    ],
    [
      "pasted words",
      async (input: Locator) => {
        await paste(input, "wide")
        await enter(input)
      },
    ],
  ] as const) {
    // The fraction is one the primitive would round, and report, on leaving.
    for (const [label, shown] of [
      ["Fill width", "320"],
      ["Hug height", "120.46"],
    ] as const) {
      test(`reports nothing for ${name}, ${label}`, async ({ page }) => {
        const { input, field } = await open(page, label)
        await input.focus()
        await edit(input)
        await expect(input).not.toBeFocused()
        await expect(field).toHaveAttribute("data-calls", "")
        // Text that is not a number stays, as in any field.
        if (name !== "a sign alone") await expect(input).toHaveValue(shown)
      })
    }
  }

  test("a step after typing is one change", async ({ page }) => {
    const { input, field } = await open(page, "Fill width")
    await type(input, "320")
    await input.press("ArrowUp")
    await leave(input)
    await expect(field).toHaveAttribute("data-calls", "step:321 commit:321")
  })

  for (const [how, finish] of [
    ["Enter", enter],
    ["leaving", leave],
  ] as const) {
    test(`without measured the number typed again sets nothing, on ${how}`, async ({
      page,
    }) => {
      const { input, field } = await open(page, "Width without measured")
      await type(input, "320")
      await finish(input)
      await expect(field).toHaveAttribute("data-calls", "commit:320")
      await expect(field).toContainText("Fill")
    })
  }

  for (const [how, finish] of [
    ["Enter", enter],
    ["leaving", leave],
  ] as const) {
    test(`without measured an untouched fraction is not rounded, on ${how}`, async ({
      page,
    }) => {
      const { input, field } = await open(page, "Height without measured")
      await expect(input).toHaveValue("120.46")
      await input.focus()
      await finish(input)
      await expect(input).not.toBeFocused()
      await expect(field).toHaveAttribute("data-calls", "")
      await expect(input).toHaveValue("120.46")
      // Typed, the shown number is a value like any other.
      await type(input, "120.46")
      await finish(input)
      await expect(field).toHaveAttribute(
        "data-calls",
        "type:120.46 commit:120.46"
      )
    })
  }

  test("without measured a step from a fraction is one change", async ({
    page,
  }) => {
    const { input, field } = await open(page, "Height without measured")
    await input.press("ArrowUp")
    await leave(input)
    await expect(field).toHaveAttribute(
      "data-calls",
      "step:121.46 commit:121.46"
    )
  })
})

test.describe("NumberField Escape", () => {
  const stories = async (page: Page, name: string) => {
    await page.goto(`${showcase}#/number-field/stories`)
    const input = page.getByLabel(name, { exact: true })
    await expect(input).toBeVisible()
    return input
  }
  /** The old value is back, all of it selected, and the field still has the focus. */
  const restored = async (input: Locator, value: string) => {
    await expect(input).toBeFocused()
    await expect(input).toHaveValue(value)
    await expect
      .poll(() =>
        input.evaluate((node: HTMLInputElement) =>
          node.value.slice(node.selectionStart!, node.selectionEnd!)
        )
      )
      .toBe(value)
  }
  const edits = [
    ["typing", (input: Locator) => input.pressSequentially("55")],
    ["emptying", (input: Locator) => input.press("Backspace")],
    ["letters", (input: Locator) => input.pressSequentially("abc")],
    ["a sign alone", (input: Locator) => input.pressSequentially("-")],
  ] as const

  for (const [name, shown] of [
    ["Fill width", "320"],
    ["Height without measured", "120.46"],
  ] as const) {
    for (const [how, edit] of edits) {
      test(`keeps the focus after ${how}, ${name}`, async ({ page }) => {
        const input = await stories(page, name)
        const field = page.locator("[data-calls]").filter({ has: input })
        await input.focus()
        await edit(input)
        await input.press("Escape")
        await restored(input, shown)
        await input.press("Escape")
        await restored(input, shown)
        await expect(field).toHaveAttribute("data-focus", "focus")
        await input.press("Tab")
        await expect(input).not.toBeFocused()
        await expect(field).toHaveAttribute("data-focus", "focus blur")
        await expect(field).toHaveAttribute("data-calls", "")
        await expect(input).toHaveValue(shown)
      })
    }

    test(`takes a new number after it, ${name}`, async ({ page }) => {
      const input = await stories(page, name)
      const field = page.locator("[data-calls]").filter({ has: input })
      await input.focus()
      await input.pressSequentially("55")
      await input.press("Escape")
      await input.pressSequentially("7")
      await expect(input).toHaveValue("7")
      await input.press("Enter")
      await expect(field).toHaveAttribute("data-calls", "type:7 commit:7")
    })
  }

  for (const [how, edit] of edits) {
    test(`shows the placeholder again after ${how}`, async ({ page }) => {
      const input = await stories(page, "Drawn width")
      const field = page.locator("div.w-40").filter({ has: input })
      await expect(field).toHaveCount(1)
      await input.focus()
      await edit(input)
      await input.press("Escape")
      await restored(input, "")
      await expect(input).toHaveAttribute("placeholder", "Fill")
      await input.press("Tab")
      await expect(input).toHaveValue("")
      await expect(field).not.toHaveAttribute("data-committed")
    })
  }

  test("keeps the focus in a field with an action", async ({ page }) => {
    const input = await stories(page, "Width without a unit")
    await input.focus()
    await input.pressSequentially("5")
    await input.press("Escape")
    await restored(input, "123456789.25")
    // The action is still the next stop.
    await input.press("Tab")
    await expect(page.locator("button:focus")).toHaveAccessibleName("Reset")
  })
})
