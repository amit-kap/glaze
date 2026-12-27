import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

type Field = {
  name: string
  page: string
  /** The field's frame, or the trigger. */
  root: string
  slot: string
  /** What takes focus before the action, and shows the value. */
  control: string
  /** What the control shows once the reset was pressed. */
  reset: string
}

const fields: Field[] = [
  {
    name: "NumberField",
    page: "number-field",
    root: '[data-slot="number-field"]',
    slot: '[data-slot="number-field-action"]',
    control: '[data-slot="number-field-input"]',
    reset: "40",
  },
  {
    name: "ColorField",
    page: "color-field",
    root: '[data-slot="color-field"]',
    slot: '[data-slot="color-field-action"]',
    control: '[data-slot="color-field-input"]',
    reset: "0C8CE9",
  },
  {
    name: "FontFamilyPicker",
    page: "font-picker",
    root: '[data-slot="font-family-picker"]',
    slot: '[data-slot="font-family-picker-action"]',
    control: '[data-slot="font-family-picker"]',
    reset: "Arial",
  },
  {
    name: "FontWeightPicker",
    page: "font-picker",
    root: '[data-slot="font-weight-picker"]',
    slot: '[data-slot="font-weight-picker-action"]',
    control: '[data-slot="font-weight-picker"]',
    reset: "Regular",
  },
  {
    name: "SelectTrigger",
    page: "select",
    root: '[data-slot="select-trigger"]',
    slot: '[data-slot="select-trigger-action"]',
    control: '[data-slot="select-trigger"]',
    reset: "Apple",
  },
]

const preview = (page: Page) => page.getByTestId("playground-preview")

async function open(page: Page, field: Field, query = "hoverAction=true") {
  await page.goto(`${showcase}#/${field.page}?${query}`)
  // A change of hash alone keeps the page, and the value with it.
  await page.reload()
  await expect(preview(page).locator(field.root)).toBeVisible()
  await page.mouse.move(0, 0)
}

const box = async (locator: Locator) => (await locator.boundingBox())!

/** The reset has faded out, and takes no pointer, or is fully there. */
async function expectShown(slot: Locator, shown: boolean) {
  await expect(slot).toHaveCSS("opacity", shown ? "1" : "0")
  await expect(slot).toHaveCSS("pointer-events", shown ? "auto" : "none")
}

const hasFocus = (locator: Locator) =>
  locator.evaluate((node) => node === document.activeElement)

const shows = (control: Locator, value: string) =>
  control
    .evaluate((node) =>
      node instanceof HTMLInputElement ? node.value : node.textContent!.trim()
    )
    .then((shown) => expect(shown).toBe(value))

for (const field of fields) {
  test(`${field.name} shows its action on hover and keyboard focus`, async ({
    page,
  }) => {
    const errors = trackErrors(page)
    await open(page, field)
    const root = preview(page).locator(field.root)
    const slot = preview(page).locator(field.slot)
    const control = preview(page).locator(field.control)
    const action = slot.getByRole("button", { name: "Reset" })

    await expectShown(slot, false)
    const rest = [await box(root), await box(control)]
    await root.hover()
    await expectShown(slot, true)
    expect([await box(root), await box(control)]).toEqual(rest)

    // The button is the slot's size, inside the frame.
    const [frame, button] = [await box(root), await box(action)]
    expect(button.width).toBe(20)
    expect(button.height).toBe(20)
    expect(button.y).toBeGreaterThan(frame.y)
    expect(button.y + button.height).toBeLessThan(frame.y + frame.height)
    expect(button.x).toBeGreaterThan(frame.x)
    expect(button.x + button.width).toBeLessThan(frame.x + frame.width)

    await page.mouse.move(0, 0)
    await expectShown(slot, false)
    // Next after the field in the tab order.
    await control.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expectShown(slot, true)
    await page.keyboard.press("Tab")
    expect(await hasFocus(action)).toBe(true)
    await expectShown(slot, true)
    errors.expectNone()
  })

  test(`${field.name} action is pressed without opening the field`, async ({
    page,
  }) => {
    await open(page, field)
    const root = preview(page).locator(field.root)
    const control = preview(page).locator(field.control)
    const action = preview(page)
      .locator(field.slot)
      .getByRole("button", { name: "Reset" })

    for (const press of ["click", "Enter"]) {
      // Something to put back.
      if (field.name === "NumberField") {
        await control.fill("7")
        await control.press("Enter")
      } else if (field.name === "ColorField") {
        await control.fill("FF0000")
        await control.press("Enter")
      } else {
        await control.click()
        await page.getByRole("option").nth(2).click()
        await expect(page.getByRole("listbox")).toBeHidden()
      }
      await page.mouse.move(0, 0)
      if (press === "click") {
        await root.hover()
        await action.click()
      } else {
        await action.focus()
        await action.press("Enter")
      }
      await shows(control, field.reset)
      await expect(page.getByRole("listbox")).toHaveCount(0)
      await expect(page.getByRole("dialog")).toHaveCount(0)
    }
  })

  test(`${field.name} keeps its size and value's place with an action`, async ({
    page,
  }) => {
    const places = async () => {
      const root = await box(preview(page).locator(field.root))
      const value = await box(preview(page).locator(field.control))
      return [root.width, root.height, value.x - root.x, value.y - root.y]
    }
    await open(page, field, "")
    await expect(preview(page).locator(field.slot)).toHaveCount(0)
    const without = await places()
    await open(page, field)
    expect(await places()).toEqual(without)
  })

  test(`${field.name} hides the action when disabled`, async ({ page }) => {
    await open(page, field, "hoverAction=true&disabled=true")
    const slot = preview(page).locator(field.slot)
    await preview(page).locator(field.root).hover({ force: true })
    await expect(slot).toHaveCSS("visibility", "hidden")
    // A hidden button cannot take focus, so Tab passes it by.
    await slot.locator("button").evaluate((button) => button.focus())
    expect(await hasFocus(slot.locator("button"))).toBe(false)
  })
}

// Every size, with values too long for their field, in both directions.
for (const id of ["number-field", "color-field", "font-picker", "select"]) {
  for (const dir of ["ltr", "rtl"]) {
    test(`${id} cuts a long value before the action (${dir})`, async ({
      page,
    }) => {
      await page.goto(`${showcase}#/${id}/stories`)
      const story = page.locator('[data-story="HoverAction"]')
      await expect(story).toBeVisible()
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir)
      const slots = story.locator('[data-slot$="-action"]')
      expect(await slots.count()).toBeGreaterThan(1)
      for (const slot of await slots.all()) {
        const overlaps = await slot.evaluate((slot) => {
          // The field: the wrapper of a trigger, or the box around an input.
          const field = slot.parentElement!
          const value = field.querySelector(
            'input, [data-slot="select-value"], [data-slot="font-family-picker"] > span'
          )!
          const [a, b] = [value, slot].map((n) => n.getBoundingClientRect())
          return Math.min(a!.right, b!.right) - Math.max(a!.left, b!.left)
        })
        expect(overlaps).toBeLessThanOrEqual(0)
        // Over the room the trigger keeps, to the pixel.
        const room = slot.locator("..").locator('[data-slot$="-action-room"]')
        if (await room.count())
          expect(
            Math.abs((await box(slot)).x - (await box(room)).x)
          ).toBeLessThan(1)
      }
    })
  }
}

test("NumberField action survives an emptied field", async ({ page }) => {
  const field = fields[0]!
  await open(page, field)
  const root = preview(page).locator(field.root)
  const input = preview(page).locator(field.control)
  const action = preview(page).getByRole("button", { name: "Reset" })

  await input.fill("")
  await input.press("Tab")
  expect(await hasFocus(action)).toBe(true)
  await shows(input, "40")

  await input.fill("7")
  await input.press("Enter")
  await input.fill("")
  await root.hover()
  await action.click()
  await shows(input, "40")

  // Half-typed text is entered by leaving the input, and then reset.
  await input.fill("55")
  await action.click()
  await shows(input, "40")
})

test("a focused field keeps focus when its action comes and goes", async ({
  page,
}) => {
  await page.goto(`${showcase}#/select/stories`)
  const story = page.locator('[data-story="HoverAction"]')
  const trigger = story.getByRole("combobox", { name: "Only when changed" })
  const wrapper = story
    .locator('[data-slot="select-trigger-wrapper"]')
    .filter({ has: page.getByRole("combobox", { name: "Only when changed" }) })
  const reset = wrapper.getByRole("button", { name: "Reset" })
  await expect(trigger).toBeVisible()
  await expect(reset).toHaveCount(0)

  await trigger.focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(reset).toHaveCount(1)
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Tab")
  await expect(reset).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(reset).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(page.getByRole("listbox")).toHaveCount(0)
})

test("the trigger keeps its hover look under the action", async ({ page }) => {
  const field = fields[4]!
  await open(page, field)
  const root = preview(page).locator(field.root)
  const border = () =>
    root.evaluate((node) => getComputedStyle(node).borderTopColor)
  const rest = await border()
  await root.hover({ position: { x: 4, y: 4 } })
  await page.waitForTimeout(300)
  expect(await border()).not.toBe(rest)
  const hovered = await border()
  await preview(page).locator(field.slot).hover()
  await page.waitForTimeout(300)
  expect(await border()).toBe(hovered)
})

test.describe("without hover", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("the action always shows", async ({ page }) => {
    for (const field of fields) {
      await open(page, field)
      await expectShown(preview(page).locator(field.slot), true)
    }
  })
})
