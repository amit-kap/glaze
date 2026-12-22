import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// The recorder in its stories: what a press does while it records, and that
// nothing else on the page hears it.
const showcase = `http://localhost:${ports.showcase}/`

async function open(page: Page, story: string) {
  await page.goto(`${showcase}#/shortcut-recorder/stories`)
  const root = page.locator(`[data-story="${story}"]`)
  await expect(root).toBeVisible()
  return root
}

/** Listeners an app might have, added after the page loaded, capture ones on
    window first among them. */
async function listen(page: Page) {
  await page.evaluate(() => {
    const heard: string[] = []
    Object.assign(window, { heard })
    for (const type of ["keydown", "keypress", "keyup"])
      for (const target of [window, document, document.body])
        for (const capture of [true, false])
          target.addEventListener(
            type,
            (event) => heard.push(`${type} ${(event as KeyboardEvent).code}`),
            capture
          )
  })
  const read = () =>
    page.evaluate(() =>
      (window as unknown as { heard: string[] }).heard.splice(0)
    )
  return read
}

async function recorder(page: Page, story = "Default", label = "Duplicate") {
  const root = await open(page, story)
  const button = root.getByRole("button", { name: label, exact: true })
  return {
    root,
    button,
    chips: button.locator("[data-slot=kbd]"),
    status: root.getByRole("status"),
    heard: root.getByTestId("heard"),
  }
}

// The platform decides the modifier names.
const names = (page: Page) =>
  page.evaluate(() =>
    /Mac/.test(navigator.platform) ? ["⇧", "⌘"] : ["Shift", "Meta"]
  )

test("records the next press, by keyboard alone, and nothing else hears it", async ({
  page,
}) => {
  const tracked = trackErrors(page)
  const { button, chips, status, heard } = await recorder(page)
  const [shift, meta] = await names(page)
  await expect(chips).toHaveText(["⌘", "D"])
  await expect(button).toHaveAccessibleDescription("Command D")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(status).toHaveText("")
  const read = await listen(page)

  await button.focus()
  await page.keyboard.press("Enter")
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await expect(button).toContainText("Press keys")
  await expect(status).toContainText("Duplicate: Press the new shortcut")
  await read()

  await page.keyboard.press("Meta+Shift+KeyK")
  await expect(chips).toHaveText([shift!, meta!, "K"])
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(button).toBeFocused()
  await expect(status).toHaveText(/^Duplicate: .*K$/)
  await expect(heard).toHaveText("Recorded KeyK")
  expect(await read()).toEqual([])

  // Recording is over: the page hears the keys again.
  await page.keyboard.press("KeyJ")
  expect(await read()).not.toEqual([])
  tracked.expectNone()
})

for (const key of ["Enter", "Space", "Tab", "Shift+Escape", "Alt+Backspace"]) {
  test(`${key} is a shortcut like any other, and does not act`, async ({
    page,
  }) => {
    const { button, heard } = await recorder(page)
    await button.click()
    const read = await listen(page)
    await page.keyboard.press(key)
    await expect(heard).toContainText("Recorded")
    await expect(button).toHaveAttribute("aria-pressed", "false")
    await expect(button).toBeFocused()
    expect(await read()).toEqual([])
  })
}

test("a held key repeats into nothing, also after it was recorded", async ({
  page,
}) => {
  const { button, chips, heard } = await recorder(page)
  await button.focus()
  // Held from the press that starts recording: its repeats are not a shortcut.
  await page.keyboard.down("Enter")
  await page.keyboard.down("Enter")
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await expect(heard).toBeEmpty()
  await page.keyboard.up("Enter")

  const read = await listen(page)
  await page.keyboard.down("Enter")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  // The recorded key still held: it must not press the button again.
  await page.keyboard.down("Enter")
  await page.keyboard.up("Enter")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(chips).toHaveCount(1)
  expect(await read()).toEqual([])
})

test("Esc leaves, Backspace alone clears", async ({ page }) => {
  const { button, chips } = await recorder(page)
  await button.click()
  const read = await listen(page)
  await page.keyboard.press("Escape")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(chips).toHaveText(["⌘", "D"])
  expect(await read()).toEqual([])

  await button.click()
  await page.keyboard.press("Backspace")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(chips).toHaveCount(0)
  await expect(button).toContainText("None")
  await expect(button).toHaveAccessibleDescription("None")
  expect(await read()).toEqual([])
})

test("a lone modifier is reported and recording goes on", async ({ page }) => {
  const { button, chips, heard } = await recorder(page)
  await button.click()
  const read = await listen(page)
  await page.keyboard.press("Shift")
  await expect(heard).toHaveText("Shift alone is not a shortcut")
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await expect(chips).toHaveCount(0)
  expect(await read()).toEqual([])

  // With a key after it, the modifier is part of the stroke, not alone.
  await page.keyboard.down("Control")
  await page.keyboard.press("KeyP")
  await page.keyboard.up("Control")
  await expect(heard).toHaveText("Recorded KeyP")
  await expect(chips).toHaveCount(2)
})

test("keys of an input method composition are not recorded", async ({
  page,
}) => {
  const { button, heard } = await recorder(page)
  await button.click()
  const read = await listen(page)
  const prevented = await button.evaluate((element) => {
    const event = new KeyboardEvent("keydown", {
      code: "KeyA",
      key: "Process",
      isComposing: true,
      bubbles: true,
      cancelable: true,
    })
    element.dispatchEvent(event)
    return event.defaultPrevented
  })
  expect(prevented).toBe(false)
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await expect(heard).toBeEmpty()
  expect(await read()).toEqual([])
})

test("leaving the button ends the recording", async ({ page }) => {
  const { button, chips } = await recorder(page)
  await button.click()
  await button.blur()
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(chips).toHaveText(["⌘", "D"])
  const read = await listen(page)
  await page.keyboard.press("KeyJ")
  expect(await read()).not.toEqual([])
})

test("a second click stops it", async ({ page }) => {
  const { button } = await recorder(page)
  await button.click()
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await button.click()
  await expect(button).toHaveAttribute("aria-pressed", "false")
})

test("in a dialog, Esc leaves the recording and not the dialog", async ({
  page,
}) => {
  const tracked = trackErrors(page)
  const root = await open(page, "InDialog")
  await root.getByRole("button", { name: "Shortcuts" }).click()
  const dialog = page.getByRole("dialog")
  const button = dialog.getByRole("button", { name: "Duplicate" })
  await button.click()
  await page.keyboard.press("Escape")
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await expect(dialog).toBeVisible()

  // Closed while recording, by the pointer: the page hears keys again.
  await button.click()
  await dialog.getByRole("button", { name: "Close" }).click()
  await expect(dialog).toBeHidden()
  const read = await listen(page)
  await page.keyboard.press("KeyJ")
  expect(await read()).not.toEqual([])
  tracked.expectNone()
})

test("a recorder held recording keeps the keys, and lets them go when removed", async ({
  page,
}) => {
  const { button } = await recorder(page, "Recording")
  // On the page from the start, it takes neither focus nor keys.
  await expect(button).toHaveAttribute("aria-pressed", "true")
  await expect(button).not.toBeFocused()
  const read = await listen(page)
  await page.keyboard.press("KeyJ")
  expect(await read()).not.toEqual([])

  await button.focus()
  await page.keyboard.press("KeyJ")
  expect(await read()).toEqual([])
  // The page changes under it.
  await page.goto(`${showcase}#/kbd`)
  await expect(button).toHaveCount(0)
  await read()
  await page.keyboard.press("KeyJ")
  expect(await read()).not.toEqual([])
})
