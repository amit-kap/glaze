import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// What the grid draws for the flex alignments beyond its nine points, measured
// on the bars in the component's stories.
const showcase = `http://localhost:${ports.showcase}/`

type Box = { x: number; y: number; width: number; height: number }

async function open(page: Page) {
  await page.goto(`${showcase}#/alignment-grid/stories`)
  return page.locator('[data-story="BeyondPoints"]')
}

/** The three bars in the grid's own coordinates, read along the direction and
    across it, so one set of expectations covers a row and a column. */
async function bars(grid: Locator, direction: "row" | "column") {
  const glyph = grid.locator("[data-slot=alignment-grid-glyph]")
  await expect(glyph).toHaveCount(1)
  const frame = (await grid.boundingBox())!
  const boxes = await glyph
    .locator("> span")
    .evaluateAll((spans) =>
      spans.map((span) => span.getBoundingClientRect().toJSON() as Box)
    )
  expect(boxes).toHaveLength(3)
  return boxes.map((box) => {
    const x = box.x - frame.x
    const y = box.y - frame.y
    const row = direction === "row"
    const main = row ? x : y
    const cross = row ? y : x
    const thick = row ? box.width : box.height
    const length = row ? box.height : box.width
    return {
      centre: main + thick / 2,
      start: cross,
      end: cross + length,
      length,
    }
  })
}

// The grid is 72px: cells of 24px, so a track's middle is at 12, 36 or 60.
const SIDE = 72

for (const direction of ["row", "column"] as const) {
  test.describe(`AlignmentGrid beyond the nine points, ${direction}`, () => {
    const grid = (story: Locator, main: string, cross: string) =>
      story.getByRole("radiogroup", {
        name: `${direction} ${main} ${cross}`,
        exact: true,
      })

    test("spreads the bars along the direction", async ({ page }) => {
      const tracked = trackErrors(page)
      const story = await open(page)
      const first: number[] = []
      for (const main of ["between", "around", "evenly"]) {
        const drawn = await bars(grid(story, main, "center"), direction)
        const [a, b, c] = drawn.map((bar) => bar.centre)
        // Even about the middle of the grid, in the middle track across.
        expect(b).toBeCloseTo(SIDE / 2, 0)
        expect(b! - a!).toBeCloseTo(c! - b!, 0)
        for (const bar of drawn)
          expect((bar.start + bar.end) / 2).toBeCloseTo(SIDE / 2, 0)
        first.push(a!)
      }
      // Between reaches furthest out, then around, then evenly.
      expect(first[0]).toBeLessThan(10)
      expect(first[1]! - first[0]!).toBeGreaterThan(5)
      expect(first[2]! - first[1]!).toBeGreaterThan(2)
      tracked.expectNone()
    })

    test("stretches the bars across the direction", async ({ page }) => {
      const story = await open(page)
      const drawn = await bars(grid(story, "center", "stretch"), direction)
      for (const bar of drawn) {
        expect(bar.length).toBeGreaterThan(SIDE - 16)
        expect((bar.start + bar.end) / 2).toBeCloseTo(SIDE / 2, 0)
      }
      // Together with a spread value: full length and spread apart.
      const spread = await bars(grid(story, "between", "stretch"), direction)
      expect(spread[0]!.length).toBeGreaterThan(SIDE - 16)
      expect(spread[2]!.centre - spread[0]!.centre).toBeGreaterThan(SIDE - 24)
    })

    test("ends the bars on one line for baseline", async ({ page }) => {
      const story = await open(page)
      for (const main of ["center", "between"]) {
        const target = grid(story, main, "baseline")
        const drawn = await bars(target, direction)
        // The first track across. A row lines up the bars' far ends, a column
        // their near ones.
        const ends = drawn.map((bar) =>
          direction === "row" ? bar.end : bar.start
        )
        expect(new Set(ends.map(Math.round)).size).toBe(1)
        expect(new Set(drawn.map((bar) => bar.length)).size).toBe(3)
        for (const bar of drawn) expect(bar.end).toBeLessThanOrEqual(SIDE / 3)
        await expect(
          target.locator("[data-slot=alignment-grid-glyph]")
        ).toHaveCSS(
          direction === "row"
            ? "border-bottom-width"
            : "border-inline-start-width",
          "1px"
        )
      }
    })

    test("keeps nine points, one tab stop and the arrow keys", async ({
      page,
    }) => {
      const tracked = trackErrors(page)
      const story = await open(page)
      const target = grid(story, "between", "stretch")
      const radios = target.getByRole("radio")
      await expect(radios).toHaveCount(9)
      await expect(target.locator('[tabindex="0"]')).toHaveCount(1)
      await expect(target.getByRole("radio", { checked: true })).toHaveCount(0)

      // No axis of this value is a point, so the tab stop is the first cell.
      const topLeft = target.getByRole("radio", { name: "Top left" })
      await expect(topLeft).toHaveAttribute("tabindex", "0")
      await topLeft.focus()
      await page.keyboard.press("ArrowRight")
      const next = target.getByRole("radio", { name: "Top centre" })
      await expect(next).toBeChecked()
      await expect(next).toBeFocused()
      await expect(target.locator('[tabindex="0"]')).toHaveCount(1)

      // A click gives a point again, drawn in its cell.
      const other = grid(story, "center", "stretch")
      const corner = other.getByRole("radio", { name: "Bottom right" })
      await corner.click()
      await expect(corner).toBeChecked()
      await expect(
        corner.locator("[data-slot=alignment-grid-glyph]")
      ).toHaveCount(1)
      await expect(
        other.locator("[data-slot=alignment-grid-glyph]")
      ).toHaveCount(1)
      tracked.expectNone()
    })
  })
}

// What a screen reader gets, from the accessibility tree Chrome builds.
async function axTree(page: Page) {
  const session = await page.context().newCDPSession(page)
  const { nodes } = await session.send("Accessibility.getFullAXTree")
  await session.detach()
  return nodes
}

/** Every radio the tree gives a description, as "name: description". */
async function described(page: Page) {
  return (await axTree(page))
    .filter((node) => node.role?.value === "radio" && node.description?.value)
    .map((node) => `${node.name?.value}: ${node.description?.value}`)
}

const WORDS: Record<string, [x: string, y: string]> = {
  start: ["left", "top"],
  center: ["centre", "middle"],
  end: ["right", "bottom"],
  between: ["space between", "space between"],
  around: ["space around", "space around"],
  evenly: ["space evenly", "space evenly"],
  stretch: ["stretch", "stretch"],
  baseline: ["baseline", "baseline"],
}
const POINTS = ["start", "center", "end"]

for (const direction of ["row", "column"] as const) {
  test(`a screen reader hears every value, ${direction}`, async ({ page }) => {
    const tracked = trackErrors(page)
    const query = (along: string, across: string) =>
      `#/alignment-grid?direction=${direction}&along=${along}&across=${across}`
    await page.goto(`${showcase}${query("start", "start")}`)
    const grid = page
      .getByTestId("playground-preview")
      .getByRole("radiogroup", { name: "Alignment" })
    for (const along of [...POINTS, "between", "around", "evenly"]) {
      for (const across of [...POINTS, "stretch", "baseline"]) {
        await page.evaluate(
          (hash) => (location.hash = hash),
          query(along, across)
        )
        const [x, y] = direction === "row" ? [along, across] : [across, along]
        const point = POINTS.includes(x) && POINTS.includes(y)
        const name = `${WORDS[y]![1]} ${WORDS[x]![0]}`
        if (point) {
          // The checked radio says it; no description repeats it.
          await expect(
            grid.getByRole("radio", { checked: true })
          ).toHaveAccessibleName(new RegExp(`^${name}$`, "i"))
          expect(await described(page)).toEqual([])
        } else {
          await expect(
            grid.locator('[tabindex="0"]')
          ).toHaveAccessibleDescription(
            `Vertical ${WORDS[y]![1]}, horizontal ${WORDS[x]![0]}`
          )
          const heard = await described(page)
          expect(heard).toHaveLength(1)
          expect(heard[0]).toContain(
            `: Vertical ${WORDS[y]![1]}, horizontal ${WORDS[x]![0]}`
          )
        }
      }
    }
    tracked.expectNone()
  })
}

test("a change is announced only while the grid has focus", async ({
  page,
}) => {
  const tracked = trackErrors(page)
  const hash = (along: string, across: string) =>
    `#/alignment-grid?along=${along}&across=${across}`
  const change = (along: string, across: string) =>
    page.evaluate((to) => (location.hash = to), hash(along, across))
  await page.goto(`${showcase}${hash("center", "center")}`)
  const grid = page
    .getByTestId("playground-preview")
    .getByRole("radiogroup", { name: "Alignment" })
  const live = grid.locator("[aria-live]")

  // Not focused: the description follows the value, and nothing speaks.
  await change("between", "center")
  const middleLeft = grid.getByRole("radio", { name: "Middle left" })
  await expect(middleLeft).toHaveAccessibleDescription(
    "Vertical middle, horizontal space between"
  )
  await expect(live).toBeEmpty()

  // Focus arrives: the description is read with the radio, not twice.
  await middleLeft.focus()
  await expect(live).toBeEmpty()

  // A change from outside, focus staying put, is said.
  await change("between", "stretch")
  await expect(live).toHaveText("Vertical stretch, horizontal space between")
  await expect(grid.getByRole("radio", { name: "Top left" })).toHaveAttribute(
    "tabindex",
    "0"
  )
  await expect(middleLeft).toBeFocused()
  const spoken = (await axTree(page)).filter(
    (node) =>
      node.name?.value !== undefined &&
      node.role?.value === "StaticText" &&
      node.name.value === "Vertical stretch, horizontal space between"
  )
  expect(spoken.length).toBeGreaterThan(0)

  // A pick is a point: the checked radio says it, and the region falls silent.
  await page.keyboard.press("ArrowRight")
  await expect(grid.getByRole("radio", { checked: true })).toBeFocused()
  await expect(live).toBeEmpty()
  expect(await described(page)).toEqual([])

  // From a point to a value beyond them, still focused.
  await change("evenly", "baseline")
  await expect(live).toHaveText("Vertical baseline, horizontal space evenly")

  // Focus leaves: the region empties and stays quiet.
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(live).toBeEmpty()
  await change("around", "end")
  await expect(
    grid.getByRole("radio", { name: "Bottom left" })
  ).toHaveAccessibleDescription("Vertical bottom, horizontal space around")
  await expect(live).toBeEmpty()
  tracked.expectNone()
})

test("the playground tries the new values", async ({ page }) => {
  const tracked = trackErrors(page)
  await page.goto(
    `${showcase}#/alignment-grid?direction=column&along=evenly&across=stretch`
  )
  const preview = page.getByTestId("playground-preview")
  const code = page.getByTestId("playground-code").locator("pre")
  const result = page.getByTestId("alignment-result")
  await expect(code).toContainText('x: "stretch",')
  await expect(code).toContainText('y: "evenly",')
  await expect(code).toContainText("AlignmentGridShownValue")
  await expect(result).toHaveCSS("justify-content", "space-evenly")
  await expect(result).toHaveCSS("align-items", "stretch")
  await preview.getByRole("radio", { name: "Middle centre" }).click()
  await expect(result).toHaveCSS("justify-content", "center")
  await expect(result).toHaveCSS("align-items", "center")
  tracked.expectNone()
})
