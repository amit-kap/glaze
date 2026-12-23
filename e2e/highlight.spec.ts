import { expect, test, type Locator, type Page } from "@playwright/test"

import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// The highlight layer is the scope's ::after: its box is the scope's own box
// plus the translate, width and height the layer reads from --highlight-*.
type Box = { x: number; y: number; w: number; h: number }

async function layerOf(scope: Locator) {
  return scope.evaluate((node) => {
    const style = getComputedStyle(node, "::after")
    const rect = node.getBoundingClientRect()
    const [tx = 0, ty = 0] = style.translate.split(" ").map(parseFloat)
    return {
      x: rect.left + node.clientLeft + (tx || 0) - node.scrollLeft,
      y: rect.top + node.clientTop + (ty || 0) - node.scrollTop,
      ty: ty || 0,
      w: parseFloat(style.width),
      h: parseFloat(style.height),
      opacity: parseFloat(style.opacity),
      radius: style.borderTopLeftRadius,
      lit: node.hasAttribute("data-highlight"),
      overflow: node.scrollHeight - node.clientHeight,
    }
  })
}

async function boxOf(row: Locator) {
  return row.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    return {
      x: rect.left,
      y: rect.top,
      w: rect.width,
      h: rect.height,
      radius: style.borderTopLeftRadius,
      background: style.backgroundColor,
    }
  })
}

function expectOn(layer: Box, row: Box) {
  for (const key of ["x", "y", "w", "h"] as const)
    expect(Math.abs(layer[key] - row[key]), key).toBeLessThan(0.75)
}

/** Records the layer's vertical position on every frame until read. */
async function recordTravel(scope: Locator) {
  await scope.evaluate((node) => {
    const frames: number[] = []
    const win = window as unknown as { __travel?: number[]; __stop?: boolean }
    win.__travel = frames
    win.__stop = false
    const tick = () => {
      const style = getComputedStyle(node, "::after")
      frames.push(parseFloat(style.translate.split(" ")[1] ?? "0") || 0)
      if (!win.__stop) requestAnimationFrame(tick)
    }
    tick()
  })
}

async function readTravel(page: Page) {
  return page.evaluate(() => {
    const win = window as unknown as { __travel: number[]; __stop: boolean }
    win.__stop = true
    return win.__travel
  })
}

/** True when some frame sits strictly between the two positions. */
const travelled = (frames: number[], from: number, to: number) => {
  const [low, high] = from < to ? [from, to] : [to, from]
  return frames.some((y) => y > low + 2 && y < high - 2)
}

test.describe("Command highlight", () => {
  async function open(page: Page) {
    await page.goto(`${showcase}#/command/stories`)
    const card = page.locator('[data-story="Default"]')
    const list = card.locator("[data-slot=command-list]")
    await expect(list).toBeVisible()
    await card.getByRole("combobox").focus()
    return {
      card,
      list,
      current: list.locator('[cmdk-item][data-selected="true"]'),
    }
  }

  test("the layer glides with the arrows and stays on the row", async ({
    page,
  }) => {
    const { list, current } = await open(page)
    await expect(current).toHaveText("Calendar")
    expectOn(await layerOf(list), await boxOf(current))

    const before = await layerOf(list)
    await recordTravel(list)
    await page.keyboard.press("ArrowDown")
    await expect(current).toHaveText("Search Emoji")
    await page.waitForTimeout(400)
    const frames = await readTravel(page)
    const row = await boxOf(current)
    // It was between the two rows on the way, and ends on the new one.
    const after = await layerOf(list)
    expect(travelled(frames, before.ty, after.ty)).toBe(true)
    expectOn(after, row)
    // The row paints nothing of its own; the layer takes its corners.
    expect(row.background).toBe("rgba(0, 0, 0, 0)")
    expect(after.radius).toBe(row.radius)
    expect(after.opacity).toBe(1)
  })

  test("the layer follows the pointer", async ({ page }) => {
    const { list, current } = await open(page)
    const target = list.getByRole("option", { name: "Billing" })
    // The pointer reaches only what is in the window.
    await target.scrollIntoViewIfNeeded()
    const start = await layerOf(list)
    await recordTravel(list)
    const box = (await target.boundingBox())!
    await page.mouse.move(box.x + 30, box.y + 8)
    await page.mouse.move(box.x + 32, box.y + 10)
    await expect(current).toHaveText(/Billing/)
    await page.waitForTimeout(400)
    const frames = await readTravel(page)
    const end = await layerOf(list)
    expectOn(end, await boxOf(target))
    expect(travelled(frames, start.ty, end.ty)).toBe(true)
  })

  test("filtering keeps the layer on the right row, and none on no match", async ({
    page,
  }) => {
    const { list, current, card } = await open(page)
    // Go to the last row, then filter it up to the top of the list.
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowDown")
    await expect(current).toHaveText(/Settings/)
    await page.waitForTimeout(300)
    await page.keyboard.type("set")
    await expect(list.getByRole("option")).toHaveCount(1)
    await expect(current).toHaveText(/Settings/)
    await page.waitForTimeout(400)
    expectOn(await layerOf(list), await boxOf(current))

    // No match: no row, no layer, and nothing left to scroll to.
    await page.keyboard.type("zzz")
    await expect(card.getByText("No results found.")).toBeVisible()
    await page.waitForTimeout(400)
    const none = await layerOf(list)
    expect(none.lit).toBe(false)
    expect(none.opacity).toBe(0)
    expect(none.overflow).toBe(0)

    // Clearing the filter brings the layer back on the first row.
    await page.keyboard.press("Meta+a")
    await page.keyboard.press("Backspace")
    await expect(current).toHaveText("Calendar")
    await page.waitForTimeout(400)
    expectOn(await layerOf(list), await boxOf(current))
  })

  test("a command dialog's rows and layer share their corners", async ({
    page,
  }) => {
    const { list: inline, current: inlineRow } = await open(page)
    const inlineRadius = (await boxOf(inlineRow)).radius
    expect((await layerOf(inline)).radius).toBe(inlineRadius)

    await page.locator('[data-story="Basic"]').getByRole("button").click()
    const dialog = page.locator("[data-slot=dialog-content]")
    const list = dialog.locator("[data-slot=command-list]")
    const row = list.locator('[cmdk-item][data-selected="true"]')
    await expect(row).toBeVisible()
    await page.waitForTimeout(500)
    const box = await boxOf(row)
    const layer = await layerOf(list)
    expectOn(layer, box)
    expect(layer.radius).toBe(box.radius)
    expect(box.radius).not.toBe(inlineRadius)
  })

  test("reduced motion drops the glide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const { list, current } = await open(page)
    expect(
      await list.evaluate(
        (node) => getComputedStyle(node, "::after").transitionDuration
      )
    ).toBe("0s")
    const before = await layerOf(list)
    await recordTravel(list)
    await page.keyboard.press("ArrowDown")
    await expect(current).toHaveText("Search Emoji")
    await page.waitForTimeout(200)
    const frames = await readTravel(page)
    const after = await layerOf(list)
    expect(after.ty).not.toBe(before.ty)
    expect(travelled(frames, before.ty, after.ty)).toBe(false)
    expectOn(after, await boxOf(current))
  })
})

test.describe("Sidebar highlight", () => {
  // A story with a current page and more rows than fit.
  async function open(page: Page) {
    await page.goto(`${showcase}#/sidebar/stories`)
    const scope = page.locator(
      "[data-story=Scrollable] [data-slot=sidebar-content]"
    )
    await scope.evaluate((node) => node.scrollIntoView({ block: "center" }))
    const row = "[data-slot=sidebar-menu-button]"
    const active = scope.locator(`${row}[data-active]`)
    await expect(active).toHaveAttribute("aria-current", "page")
    const others = scope.locator(`${row}:not([data-active])`)
    await expect(others.nth(2)).toBeVisible()
    await page.waitForTimeout(500)
    return { scope, active, others }
  }

  async function hover(page: Page, row: Locator) {
    const box = (await row.boundingBox())!
    await page.mouse.move(box.x + 20, box.y + box.height / 2)
  }

  test("the layer glides between rows and keeps the current page's fill", async ({
    page,
  }) => {
    const { scope, active, others } = await open(page)
    const rest = (await layerOf(scope)).overflow
    const fill = (await boxOf(active)).background
    expect(fill).not.toBe("rgba(0, 0, 0, 0)")

    await hover(page, others.first())
    await page.waitForTimeout(400)
    expectOn(await layerOf(scope), await boxOf(others.first()))
    expect((await boxOf(others.first())).background).toBe("rgba(0, 0, 0, 0)")
    // The current page keeps its fill while another row is lit.
    expect((await boxOf(active)).background).toBe(fill)

    const start = await layerOf(scope)
    await recordTravel(scope)
    await hover(page, others.nth(2))
    await page.waitForTimeout(400)
    const frames = await readTravel(page)
    const end = await layerOf(scope)
    expectOn(end, await boxOf(others.nth(2)))
    expect(end.radius).toBe((await boxOf(others.nth(2))).radius)
    expect(travelled(frames, start.ty, end.ty)).toBe(true)
    expect((await boxOf(active)).background).toBe(fill)

    // On the current page itself the layer fades out: no second tint.
    await hover(page, active)
    await page.waitForTimeout(400)
    const on = await layerOf(scope)
    expect(on.lit).toBe(false)
    expect(on.opacity).toBe(0)
    expect((await boxOf(active)).background).toBe(fill)

    // Leaving the panel clears it, and parks it so it adds no scroll height.
    await page.mouse.move(5, 400)
    await page.waitForTimeout(400)
    const gone = await layerOf(scope)
    expect(gone.opacity).toBe(0)
    expect(gone.overflow).toBe(rest)
  })

  test("the layer scrolls with the rows", async ({ page }) => {
    const { scope, others } = await open(page)
    await expect
      .poll(() => scope.evaluate((n) => n.scrollHeight - n.clientHeight))
      .toBeGreaterThan(100)
    await hover(page, others.nth(1))
    await page.waitForTimeout(300)
    await scope.evaluate((node) => node.scrollBy(0, 120))
    expect(await scope.evaluate((node) => node.scrollTop)).toBeGreaterThan(50)
    // Whichever row is under the pointer once the list has moved is lit, and
    // the layer sits on it in its new place.
    const row = others.nth(4)
    await row.scrollIntoViewIfNeeded()
    await hover(page, row)
    await page.waitForTimeout(400)
    expectOn(await layerOf(scope), await boxOf(row))
    // A small scroll keeps the same row under the pointer: the layer moves
    // with the list, so it stays on that row.
    const top = await scope.evaluate((node) => node.scrollTop)
    await scope.evaluate((node) => node.scrollBy(0, 6))
    expect(await scope.evaluate((node) => node.scrollTop)).toBe(top + 6)
    expectOn(await layerOf(scope), await boxOf(row))
  })

  test("reduced motion drops the glide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const { scope, others } = await open(page)
    expect(
      await scope.evaluate(
        (node) => getComputedStyle(node, "::after").transitionDuration
      )
    ).toBe("0s")
    await hover(page, others.first())
    await page.waitForTimeout(100)
    const start = await layerOf(scope)
    await recordTravel(scope)
    await hover(page, others.nth(2))
    await page.waitForTimeout(200)
    const frames = await readTravel(page)
    const end = await layerOf(scope)
    expect(end.ty).not.toBe(start.ty)
    expect(travelled(frames, start.ty, end.ty)).toBe(false)
    expectOn(end, await boxOf(others.nth(2)))
  })
})

// A sub-menu draws a border and sits in the list's own flow; the layer must
// still lie exactly on its button, not a pixel beside it.
test.describe("Sidebar highlight on a sub-button", () => {
  for (const dir of ["ltr", "rtl"])
    test(`lies exactly on it, ${dir}`, async ({ page }) => {
      await page.goto(`${showcase}#/sidebar/stories`)
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir)
      const scope = page.locator(
        "[data-story=Sizes] [data-slot=sidebar-content]"
      )
      await scope.evaluate((node) => node.scrollIntoView({ block: "center" }))
      const row = scope
        .locator("[data-slot=sidebar-menu-sub-button]:not([data-active])")
        .first()
      await row.hover()
      await page.waitForTimeout(400)
      const layer = await layerOf(scope)
      expect(layer.lit).toBe(true)
      const box = await boxOf(row)
      // Exactly: expectOn's tolerance would let most of a pixel through.
      for (const key of ["x", "y", "w", "h"] as const)
        expect(layer[key] - box[key], key).toBeCloseTo(0, 1)
    })
})

// The options change places when `dir` does, with nothing else to say so.
test.describe("Highlight after a live direction change", () => {
  for (const { name, id, scope, row, layer } of [
    {
      name: "SegmentedControl",
      id: "segmented-control",
      scope: "[data-slot=segmented-control]",
      row: "[data-checked]",
      layer: layerOf,
    },
    {
      name: "Tabs",
      id: "tabs",
      scope: "[data-slot=tabs-list]",
      row: "[data-slot=tabs-trigger][data-active]",
      layer: (list: Locator) =>
        boxOf(list.locator("[data-slot=tabs-indicator]")),
    },
  ])
    for (const on of ["<html>", "an ancestor"]) {
      test(`${name} stays on the selected option, dir on ${on}`, async ({
        page,
      }) => {
        await page.goto(`${showcase}#/${id}/stories`)
        const list = page.locator(scope).first()
        const selected = list.locator(row)
        const target =
          on === "<html>"
            ? page.locator("html")
            : list.locator("xpath=ancestor::*[@data-story]")
        const onSelected = () =>
          expect(async () =>
            expectOn(await layer(list), await boxOf(selected))
          ).toPass({ timeout: 3000 })

        await onSelected()
        const start = (await boxOf(selected)).x
        for (const dir of ["rtl", "ltr"]) {
          await target.evaluate(
            (node, dir) => node.setAttribute("dir", dir),
            dir
          )
          // The option itself has moved, so the check below means something.
          if (dir === "rtl")
            expect((await boxOf(selected)).x).not.toBeCloseTo(start, 0)
          await onSelected()
        }
      })
    }
})

// An outline Button's hover and open tint must show on every surface, in light
// and dark, including a fill whose own text colour is set against it (T56: a
// tint of --foreground, light in dark mode, changed a light fill by 0.006).
// Painted lightness is read by painting the layers behind the button onto a
// canvas in order, then converting the pixel to OKLab.
test.describe("Outline Button hover", () => {
  const surfaces: [string, string, string?][] = [
    ["page", "background:var(--background)"],
    ["card", "background:var(--card)"],
    ["popup", "background:var(--popover)", "2"],
    ["popup in a popup", "background:var(--popover)", "3"],
    ["hover fill", "background:var(--background)", undefined],
    ["selected fill", "background:var(--background)", undefined],
    ["muted", "background:var(--muted)"],
    ["secondary", "background:var(--secondary)"],
    ["light fill", "background:oklch(0.9 0 0);color:oklch(0.205 0 0)"],
    ["primary", "background:var(--primary);color:var(--primary-foreground)"],
  ]
  const inner: Record<string, string> = {
    "hover fill": "background:var(--hover-fill)",
    "selected fill": "background:var(--selected-fill)",
  }

  for (const mode of ["light", "dark"] as const) {
    test(`changes lightness by at least 0.02 on hover and open, and keeps 4.5:1 text, on every surface (${mode})`, async ({
      page,
    }) => {
      await page.goto(`${showcase}#/button?variant=outline`)
      await page.waitForFunction(() =>
        [...document.querySelectorAll("main [data-slot=button]")].some((b) =>
          b.className.includes("tint-hover")
        )
      )
      await page.evaluate((mode) => {
        document.documentElement.classList.toggle("dark", mode === "dark")
      }, mode)
      // One outline Button per surface and state, cloned from the page's own
      // (in main: the top bar's buttons wear the brand's colours).
      await page.evaluate(
        ({ surfaces, inner }) => {
          const source = [
            ...document.querySelectorAll("main [data-slot=button]"),
          ].find((b) => b.className.includes("tint-hover"))!
          const host = document.createElement("div")
          host.id = "outline-fixture"
          host.style.cssText =
            "position:fixed;inset:0;z-index:99999;overflow:auto;padding:12px;background:var(--background);display:grid;grid-template-columns:repeat(3,1fr);gap:8px"
          for (const [name, style, level] of surfaces) {
            const wrap = document.createElement("div")
            wrap.dataset.surface_name = name
            wrap.style.cssText = `${style};padding:12px;display:flex;flex-direction:column;gap:8px`
            if (level) wrap.setAttribute("data-surface", level)
            const body = document.createElement("div")
            body.style.cssText = `${inner[name] ?? ""};padding:8px;display:flex;flex-direction:column;gap:8px`
            for (const state of ["rest", "hover", "open"]) {
              const button = source.cloneNode(true) as HTMLButtonElement
              button.dataset.state = state
              button.textContent = `Outline ${state}`
              if (state === "open") button.setAttribute("aria-expanded", "true")
              body.append(button)
            }
            wrap.append(body)
            host.append(wrap)
          }
          document.body.append(host)
        },
        { surfaces, inner }
      )

      const read = (name: string, state: string) =>
        page.evaluate(
          ({ name, state }) => {
            const node = document.querySelector<HTMLElement>(
              `#outline-fixture [data-surface_name="${name}"] [data-state=${state}]`
            )!
            const canvas = document.createElement("canvas")
            canvas.width = canvas.height = 1
            const g = canvas.getContext("2d", {
              colorSpace: "srgb",
              willReadFrequently: true,
            })!
            const paint = (css: string) => {
              g.fillStyle = css
              g.fillRect(0, 0, 1, 1)
            }
            const pixel = () => [...g.getImageData(0, 0, 1, 1).data]
            g.fillStyle = "#fff"
            g.fillRect(0, 0, 1, 1)
            const chain: HTMLElement[] = []
            for (let e: HTMLElement | null = node; e; e = e.parentElement)
              chain.unshift(e)
            for (const e of chain) {
              const style = getComputedStyle(e)
              if (style.backgroundColor !== "rgba(0, 0, 0, 0)")
                paint(style.backgroundColor)
              if (e === node) {
                const tint = style.backgroundImage.match(
                  /(?:color|rgba?|oklab|oklch)\((?:[^()]|\([^()]*\))*\)/
                )
                if (tint) paint(tint[0])
              }
            }
            const behind = pixel()
            paint(getComputedStyle(node).color)
            const text = pixel()
            const channel = (v: number) => {
              const c = v / 255
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
            }
            const luminance = ([r, gr, b]: number[]) =>
              0.2126 * channel(r) + 0.7152 * channel(gr) + 0.0722 * channel(b)
            const [r, gr, b] = behind.map(channel)
            const l = Math.cbrt(
              0.4122214708 * r + 0.5363325363 * gr + 0.0514459929 * b
            )
            const m = Math.cbrt(
              0.2119034982 * r + 0.6806995451 * gr + 0.1073969566 * b
            )
            const s = Math.cbrt(
              0.0883024619 * r + 0.2817188376 * gr + 0.6299787005 * b
            )
            const [hi, lo] = [luminance(text), luminance(behind)].sort(
              (x, y) => y - x
            )
            return {
              lightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
              contrast: (hi + 0.05) / (lo + 0.05),
            }
          },
          { name, state }
        )

      for (const [name] of surfaces) {
        await page.mouse.move(0, 0)
        const target = page.locator(
          `#outline-fixture [data-surface_name="${name}"] [data-state=hover]`
        )
        await page.waitForTimeout(350)
        const rest = await read(name, "rest")
        const open = await read(name, "open")
        await target.hover()
        // Past the colour transition.
        await page.waitForTimeout(450)
        const hover = await read(name, "hover")
        const label = `${name} (${mode})`
        expect(
          Math.abs(hover.lightness - rest.lightness),
          `${label} hover`
        ).toBeGreaterThanOrEqual(0.02)
        expect(
          Math.abs(open.lightness - rest.lightness),
          `${label} open`
        ).toBeGreaterThanOrEqual(0.02)
        expect(hover.contrast, `${label} hover text`).toBeGreaterThanOrEqual(
          4.5
        )
        expect(open.contrast, `${label} open text`).toBeGreaterThanOrEqual(4.5)
      }
    })
  }
})
