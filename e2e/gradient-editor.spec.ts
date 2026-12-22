import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// On the editor's container, not the page: the showcase's own frame does not mirror
// cleanly and would cover a handle at the edge.
const mirror = (editor: Locator, dir: "ltr" | "rtl") =>
  editor.evaluate((element, value) => (element.parentElement!.dir = value), dir)

/** The story whose parent keeps the value serialised, so every render hands the
    editor new stop objects. */
const serialised = async (page: Page, dir: "ltr" | "rtl") => {
  await page.goto(`${showcase}#/gradient-editor/stories`)
  const editor = page.getByRole("group", { name: "Saved gradient" })
  await editor.waitFor()
  await mirror(editor, dir)
  return editor
}

/** The stops' positions, in the value's order. */
const positions = (editor: Locator) =>
  editor.locator("[data-slot=gradient-editor-stop]").evaluateAll((stops) =>
    stops
      .map((stop) => ({
        index: Number((stop as HTMLElement).dataset.index),
        position: Number(
          stop.getAttribute("aria-label")!.match(/at (\d+)%/)![1]
        ),
      }))
      .sort((a, b) => a.index - b.index)
      .map((stop) => stop.position)
  )

/** Presses on a stop, then moves through each of `targets` (percent along the
    gradient) in several pointer moves, without letting go. */
const drag = async (
  page: Page,
  editor: Locator,
  stop: number,
  dir: "ltr" | "rtl"
) => {
  const track = editor.locator("[data-slot=gradient-editor-track]")
  await track.scrollIntoViewIfNeeded()
  const box = (await track.boundingBox())!
  // The track has a 1px border; positions are measured over its border box.
  const x = (percent: number) =>
    box.x + (box.width * (dir === "rtl" ? 100 - percent : percent)) / 100
  const handle = (await editor
    .locator(`[data-slot=gradient-editor-stop][data-index="${stop}"]`)
    .boundingBox())!
  const y = handle.y + handle.height / 2
  await page.mouse.move(handle.x + handle.width / 2, y)
  await page.mouse.down()
  // Off the track too, where only pointer capture keeps the moves coming.
  return (percent: number) => page.mouse.move(x(percent), y + 40, { steps: 10 })
}

for (const dir of ["ltr", "rtl"] as const) {
  test.describe(`gradient editor ${dir}`, () => {
    test("a drag keeps its stop while the parent rebuilds the stops", async ({
      page,
    }) => {
      const editor = await serialised(page, dir)
      const to = await drag(page, editor, 0, dir)
      await to(30)
      await expect.poll(() => positions(editor)).toEqual([30, 50, 100])
      // Past the middle stop, and back again.
      await to(75)
      await expect.poll(() => positions(editor)).toEqual([50, 75, 100])
      await to(20)
      await expect.poll(() => positions(editor)).toEqual([20, 50, 100])
      await page.mouse.up()
    })

    test("a drag of the last stop keeps its stop when it crosses", async ({
      page,
    }) => {
      const editor = await serialised(page, dir)
      const to = await drag(page, editor, 2, dir)
      await to(25)
      await expect.poll(() => positions(editor)).toEqual([0, 25, 50])
      await to(80)
      await expect.poll(() => positions(editor)).toEqual([0, 50, 80])
      await page.mouse.up()
    })

    test("focus follows a stop the parent rebuilds when it crosses", async ({
      page,
    }) => {
      const editor = await serialised(page, dir)
      const stops = editor.locator("[data-slot=gradient-editor-stop]")
      await stops.first().focus()
      const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight"
      // 0 to 60: past the stop at 50.
      for (let step = 0; step < 6; step++)
        await page.keyboard.press(`Shift+${forward}`)
      await expect.poll(() => positions(editor)).toEqual([50, 60, 100])
      await expect(editor.locator("[data-index='1']")).toBeFocused()
    })
  })

  test(`a drag keeps its stop when it crosses another, ${dir}`, async ({
    page,
  }) => {
    // The playground keeps the editor's own stop objects.
    await page.goto(`${showcase}#/gradient-editor?count=3`)
    const editor = page.getByRole("group", { name: "Fill gradient" })
    await editor.waitFor()
    await mirror(editor, dir)
    const to = await drag(page, editor, 0, dir)
    await to(75)
    await expect.poll(() => positions(editor)).toEqual([50, 75, 100])
    await to(20)
    await expect.poll(() => positions(editor)).toEqual([20, 50, 100])
    await page.mouse.up()
  })
}
