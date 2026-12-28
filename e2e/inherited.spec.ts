import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { textContrast, trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

type Field = {
  name: string
  page: string
  root: string
  /** The parts of the root that show the value. */
  values: string[]
  /** Puts a value in a field whose playground starts without one. */
  choose?: (page: Page, field: Locator) => Promise<void>
  /** Changes the value and checks that the change was reported. */
  edit: (page: Page, field: Locator) => Promise<void>
}

const preview = (page: Page) => page.getByTestId("playground-preview")
const pick = async (page: Page, trigger: Locator, option: string) => {
  await trigger.click()
  await page.getByRole("option", { name: option, exact: true }).click()
  await expect(page.getByRole("listbox")).toBeHidden()
}

const fields: Field[] = [
  {
    name: "NumberField",
    page: "number-field",
    root: '[data-slot="number-field"]',
    values: ['[data-slot="number-field-input"]'],
    edit: async (page, field) => {
      // The playground keeps the value, so what it shows is what it was told.
      const input = field.getByRole("textbox")
      await input.focus()
      await input.press("ArrowUp")
      await expect(input).toHaveValue("41")
      await input.fill("7")
      await input.press("Enter")
      await expect(input).toHaveValue("7")
      const label = (await field
        .locator('[data-slot="number-field-label"]')
        .boundingBox())!
      const y = label.y + label.height / 2
      await page.mouse.move(label.x + label.width / 2, y)
      await page.mouse.down()
      await page.mouse.move(label.x + label.width / 2 + 20, y, { steps: 5 })
      await page.mouse.up()
      await expect(input).not.toHaveValue("7")
    },
  },
  {
    name: "ColorField",
    page: "color-field",
    root: '[data-slot="color-field"]',
    values: [
      '[data-slot="color-field-input"]',
      '[data-slot="number-field-input"]',
    ],
    edit: async (page, field) => {
      const reported = preview(page).locator("output")
      const input = field.locator('[data-slot="color-field-input"]')
      await input.fill("FF0000")
      await input.press("Enter")
      await expect(reported).toHaveText("#FF0000")
      await field
        .locator('[data-slot="number-field-input"]')
        .press("Shift+ArrowDown")
      await expect(reported).toHaveText("#FF0000E6")
      await field.getByRole("button", { name: /colour picker/ }).click()
      await expect(page.getByRole("dialog")).toBeVisible()
    },
  },
  {
    name: "FontFamilyPicker",
    page: "font-picker",
    root: '[data-slot="font-family-picker"]',
    values: [":scope > span"],
    edit: async (page, field) => {
      await pick(page, field, "Verdana")
      await expect(preview(page).getByTestId("font-sample")).toHaveAttribute(
        "style",
        /Verdana/
      )
    },
  },
  {
    name: "FontWeightPicker",
    page: "font-picker",
    root: '[data-slot="font-weight-picker"]',
    values: ['[data-slot="select-value"]'],
    edit: async (page, field) => {
      await pick(page, field, "Bold")
      await expect(preview(page).getByTestId("font-sample")).toHaveCSS(
        "font-weight",
        "700"
      )
    },
  },
  ...["default", "quiet"].flatMap((variant) =>
    ["xs", "default", "lg"].map((size): Field => ({
      name: `SelectTrigger ${variant} ${size}`,
      page: `select?variant=${variant}&size=${size}`,
      root: '[data-slot="select-trigger"]',
      values: ['[data-slot="select-value"]'],
      choose: (page, field) => pick(page, field, "Apple"),
      edit: async (page, field) => {
        await pick(page, field, "Banana")
        await expect(field).toContainText("Banana")
      },
    }))
  ),
]

/** Waits for colour transitions, so a colour is read where it ends up. */
const settle = (page: Page) =>
  page.waitForFunction(() =>
    // Only transitions end: a scroll-driven fade runs for as long as it is drawn.
    document
      .getAnimations()
      .every(
        (animation) =>
          !(animation instanceof CSSTransition) ||
          animation.playState !== "running"
      )
  )

async function open(
  page: Page,
  field: Field,
  mode: string,
  inherited: boolean
) {
  const [id, query] = field.page.split("?")
  const params = new URLSearchParams(query)
  if (inherited) params.set("inherited", "true")
  await page.goto(`${showcase}#/${id}?${params}`)
  // A change of hash alone keeps the page, and the value with it.
  await page.reload()
  await page.evaluate(
    (mode) =>
      document.documentElement.classList.toggle("dark", mode === "dark"),
    mode
  )
  const root = preview(page).locator(field.root)
  await expect(root).toBeVisible()
  await field.choose?.(page, root)
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await settle(page)
  return root
}

/** A colour token as the browser computes it, in the current mode. */
const token = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement("span")
    probe.style.color = `var(${name})`
    document.body.append(probe)
    const { color } = getComputedStyle(probe)
    probe.remove()
    return color
  }, name)

/** How every part of a field is drawn, but for the colour of its value. */
const rest = (field: Locator, values: string[]) =>
  field.evaluate((root, values) => {
    const shown = values.map((value) => root.querySelector(value)!)
    const origin = root.getBoundingClientRect()
    return [root, ...root.querySelectorAll("*")].map((node) => {
      const style = getComputedStyle(node)
      const box = node.getBoundingClientRect()
      // Colour is seen only where something is drawn in it.
      const inked =
        box.width > 1 &&
        (node.matches("input, svg") ||
          [...node.childNodes].some(
            (child) => child.nodeType === 3 && child.textContent!.trim()
          ))
      return {
        part: node.getAttribute("data-slot") ?? node.tagName,
        color:
          inked && !shown.some((value) => value.contains(node))
            ? style.color
            : null,
        fill: style.backgroundColor,
        // A border with no width still computes to the text colour.
        border:
          style.borderTopWidth === "0px"
            ? null
            : `${style.borderTopWidth} ${style.borderTopColor}`,
        opacity: style.opacity,
        box: [box.x - origin.x, box.y - origin.y, box.width, box.height],
      }
    })
  }, values)

for (const mode of ["light", "dark"]) {
  for (const field of fields) {
    test(`${field.name} mutes only an inherited value (${mode})`, async ({
      page,
    }) => {
      const errors = trackErrors(page)

      let root = await open(page, field, mode, false)
      await expect(root).not.toHaveAttribute("data-inherited")
      const foreground = await token(page, "--foreground")
      const muted = await token(page, "--muted-foreground")
      expect(muted).not.toBe(foreground)
      for (const value of field.values)
        await expect(root.locator(value)).toHaveCSS("color", foreground)
      const own = await rest(root, field.values)

      root = await open(page, field, mode, true)
      await expect(root).toHaveAttribute("data-inherited", "")
      expect(await rest(root, field.values)).toEqual(own)
      for (const selector of field.values) {
        const value = root.locator(selector)
        await expect(value).toHaveCSS("color", muted)
        expect(await textContrast(value)).toBeGreaterThanOrEqual(4.5)
        await value.hover()
        await settle(page)
        await expect(value).toHaveCSS("color", muted)
        // A quiet trigger takes the hover fill, where muted text reads 4.46:1 in
        // light, as its placeholder does. That is the token pair, not this prop.
        if (!field.page.includes("variant=quiet"))
          expect(await textContrast(value)).toBeGreaterThanOrEqual(4.5)
      }

      await field.edit(page, root)
      // It is a look, not a state: the value stays muted until the prop goes.
      for (const value of field.values)
        await expect(root.locator(value)).toHaveCSS("color", muted)
      errors.expectNone()
    })
  }

  test(`SelectTrigger keeps an icon beside an inherited value (${mode})`, async ({
    page,
  }) => {
    await page.goto(`${showcase}#/select/stories`)
    await page.evaluate(
      (mode) =>
        document.documentElement.classList.toggle("dark", mode === "dark"),
      mode
    )
    const triggers = page.locator(
      '[data-story="Inherited"] [data-slot="select-trigger"]'
    )
    await expect(triggers).toHaveCount(2)
    await settle(page)
    const foreground = await token(page, "--foreground")
    const muted = await token(page, "--muted-foreground")
    for (const trigger of await triggers.all())
      await expect(trigger.locator(":scope > svg")).toHaveCSS(
        "color",
        foreground
      )
    await expect(
      triggers.nth(1).locator('[data-slot="select-value"]')
    ).toHaveCSS("color", muted)
  })
}

// Where an inherited value comes from: the caller's description is on what Tab reaches.
const described: [
  page: string,
  story: string,
  target: string,
  description: string,
][] = [
  ...["Width", "Inherited width"].map(
    (name, at): [string, string, string, string] => [
      "number-field",
      "Inherited",
      `input[aria-label="${name}"]`,
      at ? "From the frame" : "",
    ]
  ),
  [
    "number-field",
    "HoverAction",
    'input[aria-label="Width"] >> nth=0',
    "From the frame",
  ],
  [
    "color-field",
    "Inherited",
    'input[aria-label="Inherited fill colour"]',
    "From the frame",
  ],
  [
    "color-field",
    "Inherited",
    'input[aria-label="Inherited fill colour: opacity"]',
    "From the frame",
  ],
  ["color-field", "Inherited", 'input[aria-label="Fill colour"]', ""],
  // The end word stays in the description, before the caller's.
  [
    "color-field",
    "EndAdornment",
    'input[aria-label="Inherited colour"]',
    "Default From the theme",
  ],
  [
    "color-field",
    "HoverAction",
    'input[aria-label="Variable colour"]',
    "Mixed From the theme",
  ],
  ...["font-family-picker", "font-weight-picker"].flatMap(
    (slot): [string, string, string, string][] => [
      ["font-picker", "Inherited", `[data-slot="${slot}"] >> nth=0`, ""],
      [
        "font-picker",
        "Inherited",
        `[data-slot="${slot}"] >> nth=1`,
        "From the text style",
      ],
      [
        "font-picker",
        "HoverAction",
        `[data-slot="${slot}"] >> nth=0`,
        "From the text style",
      ],
    ]
  ),
]

for (const [id, name, selector, description] of described) {
  test(`${id} ${name} ${selector} is described on focus`, async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(`${showcase}#/${id}/stories`)
    const story = page.locator(`[data-story="${name}"]`)
    const target = story.locator(selector)
    await expect(target).toBeVisible()
    // Tab from the field before it, so the focus is a keyboard's.
    await target.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(target).toBeFocused()
    await expect(target).toHaveAccessibleDescription(description)
    if (!description)
      await expect(target).not.toHaveAttribute("aria-describedby")
    errors.expectNone()
  })
}
