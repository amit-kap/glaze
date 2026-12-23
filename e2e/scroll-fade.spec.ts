import { expect, test, type Locator, type Page } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// A list that is cut off fades at the edge with more rows (the scroll-list
// utility) and is crisp at its true start and end. The fade sizes are
// registered custom properties the scroll position animates, so they can be
// read as numbers.
async function fade(scroller: Locator) {
  return scroller.evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      top: Number.parseFloat(style.getPropertyValue("--scroll-fade-t")) || 0,
      bottom: Number.parseFloat(style.getPropertyValue("--scroll-fade-b")) || 0,
    }
  })
}

async function scrollTo(scroller: Locator, where: "start" | "middle" | "end") {
  await scroller.evaluate((node, where) => {
    const max = node.scrollHeight - node.clientHeight
    node.scrollTop = where === "start" ? 0 : where === "end" ? max : max / 2
  }, where)
}

// Start is crisp on top and faded below, the middle is faded on both, and the
// end is faded on top and crisp below.
async function expectEdges(scroller: Locator) {
  await scrollTo(scroller, "start")
  await expect.poll(() => fade(scroller)).toMatchObject({ top: 0 })
  expect((await fade(scroller)).bottom).toBeGreaterThan(10)

  await scrollTo(scroller, "middle")
  await expect
    .poll(async () => Math.min(...Object.values(await fade(scroller))))
    .toBeGreaterThan(10)

  await scrollTo(scroller, "end")
  await expect.poll(() => fade(scroller)).toMatchObject({ bottom: 0 })
  expect((await fade(scroller)).top).toBeGreaterThan(10)
}

// How far the highlighted row's box is inside the opaque part of the mask, at
// the edge it is nearest: zero or more means no part of it is faded.
async function clearance(scroller: Locator, row: string) {
  return scroller.evaluate((node, row) => {
    const style = getComputedStyle(node)
    const top =
      Number.parseFloat(style.getPropertyValue("--scroll-fade-t")) || 0
    const bottom =
      Number.parseFloat(style.getPropertyValue("--scroll-fade-b")) || 0
    const box = node.getBoundingClientRect()
    const rect = node.querySelector(row)?.getBoundingClientRect()
    if (!rect) return null
    return Math.min(
      rect.top - (box.top + node.clientTop + top),
      box.bottom - node.clientTop - bottom - rect.bottom
    )
  }, row)
}

// Resolves after a whole frame: the second callback runs once the first
// one's frame is out.
const nextFrame = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done()))
      )
  )

// Presses a key and checks the highlighted row stays clear of the fade, for
// every step. A step with no highlighted row (a combobox hands it back to the
// input between the last and first row) is skipped.
async function walk(
  page: Page,
  scroller: Locator,
  row: string,
  key: string,
  steps: number
) {
  let checked = 0
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press(key)
    // The fade is driven by the scroll position, so it has caught up with the
    // key's scroll once a frame has been rendered.
    await nextFrame(page)
    const gap = await clearance(scroller, row)
    if (gap === null) continue
    expect(gap, `${key} #${i + 1}`).toBeGreaterThanOrEqual(-0.5)
    checked++
  }
  expect(checked).toBeGreaterThan(steps - 4)
}

test.describe("Lists that scroll", () => {
  test("a menu fades where it has more, keeps its surface and its row clear of the fade", async ({
    page,
  }) => {
    // Menubar, dropdown and context menu share one set of parts. (The
    // dropdown page has menus left open that block clicks.)
    await page.goto(`${showcase}#/menubar/stories`)
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("menuitem", { name: "File" })
      .click()
    const popup = page.locator("[data-slot=menubar-content]")
    const scroller = popup.locator("> div")
    await expect(scroller).toBeVisible()

    // The mask is on the scrolling list, never on the popup's own surface.
    expect(await popup.evaluate((n) => getComputedStyle(n).maskImage)).toBe(
      "none"
    )
    await expectEdges(scroller)

    // Down through the whole menu and around from last to first, then up.
    await scrollTo(scroller, "start")
    await page.keyboard.press("ArrowDown")
    await walk(page, scroller, "[data-highlighted]", "ArrowDown", 36)
    await walk(page, scroller, "[data-highlighted]", "ArrowUp", 36)
    for (const key of ["End", "Home", "End"])
      await walk(page, scroller, "[data-highlighted]", key, 1)

    // Typeahead lands on a row clear of the fade too.
    await page.keyboard.type("Item 2", { delay: 30 })
    await walk(page, scroller, "[data-highlighted]", "ArrowDown", 1)
  })

  test("a sub-menu fades where it has more", async ({ page }) => {
    await page.goto(`${showcase}#/menubar/stories`)
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("menuitem", { name: "File" })
      .click()
    // By keyboard: a click can land just after hover opened it and close it.
    await page
      .locator("[data-slot=menubar-content]")
      .getByRole("menuitem", { name: "More" })
      .press("ArrowRight")
    const scroller = page.locator("[data-slot=menubar-sub-content] > div")
    await expect(scroller).toBeVisible()
    await expectEdges(scroller)
  })

  test("a select opens on its chosen row, fades where it has more and keeps its row clear", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/select/stories`)
    await page
      .locator('[data-story="ScrolledToSelection"]')
      .getByRole("combobox")
      .click()
    const scroller = page.getByRole("listbox")
    const chosen = scroller.getByRole("option", { name: "Option 20" })
    await expect(chosen).toBeVisible()
    // Opened on a row in the middle: faded on both edges, the row clear of both.
    await expect
      .poll(async () => Math.min(...Object.values(await fade(scroller))))
      .toBeGreaterThan(10)
    expect(
      await clearance(scroller, "[data-highlighted]")
    ).toBeGreaterThanOrEqual(-0.5)
    expect(await scroller.evaluate((n) => n.scrollTop)).toBeGreaterThan(0)

    await expectEdges(scroller)
    await walk(page, scroller, "[data-highlighted]", "ArrowDown", 45)
    await walk(page, scroller, "[data-highlighted]", "ArrowUp", 45)
    for (const key of ["End", "Home"])
      await walk(page, scroller, "[data-highlighted]", key, 1)
    // The popup's own surface is never masked.
    expect(
      await page
        .locator("[data-slot=select-content]")
        .evaluate((n) => getComputedStyle(n).maskImage)
    ).toBe("none")
  })

  test("a combobox fades where it has more and keeps its row clear", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/combobox/stories`)
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("combobox")
      .click()
    const scroller = page.locator("[data-slot=combobox-list]")
    await expect(scroller).toBeVisible()
    await expectEdges(scroller)
    await scrollTo(scroller, "start")
    await walk(page, scroller, "[data-highlighted]", "ArrowDown", 45)
    await walk(page, scroller, "[data-highlighted]", "ArrowUp", 45)
  })

  test("a command list fades where it has more and keeps its row clear", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/command/stories`)
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("button", { name: "Open Menu" })
      .click()
    const scroller = page.getByRole("dialog").locator("[cmdk-list]")
    await expect(scroller).toBeVisible()
    await expectEdges(scroller)
    await scrollTo(scroller, "start")
    const row = "[cmdk-item][data-selected=true]"
    await walk(page, scroller, row, "ArrowDown", 32)
    await walk(page, scroller, row, "ArrowUp", 32)
    for (const key of ["End", "Home"]) await walk(page, scroller, row, key, 1)
  })

  test("a command dialog still opening scrolls all the way to its row", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/command/stories`)
    // Long enough to be caught, then held at its first frame, the smallest.
    await page.evaluate(() =>
      document.documentElement.style.setProperty(
        "--duration-fade-moderate",
        "60s"
      )
    )
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("button", { name: "Open Menu" })
      .click()
    const dialog = page.getByRole("dialog")
    const scroller = dialog.locator("[cmdk-list]")
    await expect(dialog.getByRole("combobox")).toBeFocused()
    const held = await dialog.evaluate((node) => {
      const opening = node.getAnimations()
      for (const animation of opening) {
        animation.pause()
        animation.currentTime = 0
      }
      return opening.length
    })
    expect(held).toBeGreaterThan(0)
    const scale = () =>
      scroller.evaluate(
        (n) =>
          n.getBoundingClientRect().height / (n as HTMLElement).offsetHeight
      )
    expect(await scale()).toBeLessThan(0.99)

    const row = "[cmdk-item][data-selected=true]"
    for (const key of ["End", "Home", "End"]) {
      await page.keyboard.press(key)
      await nextFrame(page)
      // Read once the dialog has its full size, then held small again.
      await dialog.evaluate((node) =>
        node.getAnimations().forEach((a) => (a.currentTime = 60_000))
      )
      await nextFrame(page)
      expect(await clearance(scroller, row), key).toBeGreaterThanOrEqual(-0.5)
      await dialog.evaluate((node) =>
        node.getAnimations().forEach((a) => (a.currentTime = 0))
      )
    }
  })

  test("the gliding highlight never stretches the list past its end", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/command/stories`)
    await page
      .locator('[data-story="Scrollable"]')
      .getByRole("button", { name: "Open Menu" })
      .click()
    const scroller = page.getByRole("dialog").locator("[cmdk-list]")
    await expect(scroller).toHaveAttribute("data-highlight", "")
    // Long enough for the travel to be held still and stepped through.
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--duration-fast", "10s")
    )
    const height = await scroller.evaluate((node) => node.scrollHeight)

    // From the first row to the last, where the spring has nowhere to go.
    await page.keyboard.press("End")
    const tallest = await scroller.evaluate((node) => {
      const travel = node
        .getAnimations({ subtree: true })
        .filter(
          (a) =>
            a instanceof CSSTransition && a.transitionProperty === "translate"
        )
      let tallest = travel.length ? 0 : Number.NaN
      for (const animation of travel) animation.pause()
      for (let ms = 0; ms <= 10_000; ms += 100) {
        for (const animation of travel) animation.currentTime = ms
        tallest = Math.max(tallest, node.scrollHeight)
      }
      return tallest
    })
    expect(tallest).toBe(height)
  })

  test("a sidebar's content fades where it has more and keeps a focused row clear", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/sidebar/stories`)
    const story = page.locator('[data-story="Scrollable"]')
    const scroller = story.locator("[data-slot=sidebar-content]")
    await expectEdges(scroller)
    await scrollTo(scroller, "start")
    await story.locator("[data-slot=sidebar-menu-button]").first().focus()
    await walk(
      page,
      scroller,
      "[data-slot=sidebar-menu-button]:focus",
      "Tab",
      31
    )
  })

  test("a list that does not scroll has no fade and no scrollbar", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/menubar/stories`)
    await page
      .locator('[data-story="Default"]')
      .getByRole("menuitem")
      .first()
      .click()
    const scroller = page.locator("[data-slot=menubar-content] > div")
    await expect(scroller).toBeVisible()
    expect(
      await scroller.evaluate((n) => ({
        fits: n.scrollHeight <= n.clientHeight,
        bar: n.offsetWidth - n.clientWidth,
      }))
    ).toEqual({ fits: true, bar: 0 })
    expect(await fade(scroller)).toEqual({ top: 0, bottom: 0 })
  })
})
