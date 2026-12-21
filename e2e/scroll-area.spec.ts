import { expect, test, type Locator, type Page } from "@playwright/test"
import { ports } from "../playwright.config"

const showcase = `http://localhost:${ports.showcase}/`

// ScrollArea: a 10px grab area around a thumb that is 4px at rest and 8px on
// hover or press, a bar only where there is overflow, and edge fades on the
// axes that scroll.
async function open(page: Page, story: string, mode = "light") {
  await page.goto(`${showcase}#/scroll-area/stories`)
  await page.evaluate(
    (mode) =>
      document.documentElement.classList.toggle("dark", mode === "dark"),
    mode
  )
  await page.waitForLoadState("networkidle")
  const card = page.locator(`[data-story="${story}"]`)
  await expect(
    card.locator("[data-slot=scroll-area-scrollbar]").first()
  ).toBeVisible()
  return card
}

const bar = (card: Locator, o: string) =>
  card.locator(`[data-slot=scroll-area-scrollbar][data-orientation=${o}]`)
const thumbOf = (b: Locator) => b.locator("[data-slot=scroll-area-thumb]")

async function size(l: Locator) {
  return l.evaluate((n) => {
    const r = n.getBoundingClientRect()
    return {
      w: Math.round(r.width * 10) / 10,
      h: Math.round(r.height * 10) / 10,
    }
  })
}

// The thickness is the cross axis: width of a vertical bar, height of a
// horizontal one.
const thick = async (l: Locator, o: string) =>
  (await size(l))[o === "vertical" ? "w" : "h"]

async function settle(l: Locator) {
  await l.evaluate((n) =>
    Promise.all(n.getAnimations().map((a) => a.finished)).then(() => undefined)
  )
}

// A fade size is zero when it is `0px` or a zero multiple of the size.
const isZero = (v: string) =>
  /^(0px|calc\(0%\+\(0\*.*\)\))$/.test(v.replace(/ /g, ""))

async function fades(card: Locator) {
  return card.locator("[data-slot=scroll-area-viewport]").evaluate((n) => {
    const s = getComputedStyle(n)
    return Object.fromEntries(
      ["t", "b", "s", "e"].map((k) => [
        k,
        s.getPropertyValue(`--scroll-fade-${k}`),
      ])
    )
  })
}

// 0 is the start of both axes, 1 the end, in the reading direction.
async function scrollTo(card: Locator, at: number) {
  await card.locator("[data-slot=scroll-area-viewport]").evaluate((n, at) => {
    const rtl = getComputedStyle(n).direction === "rtl"
    n.scrollLeft = (rtl ? -1 : 1) * (n.scrollWidth - n.clientWidth) * at
    n.scrollTop = (n.scrollHeight - n.clientHeight) * at
  }, at)
}

const bars = {
  Vertical: ["vertical"],
  Horizontal: ["horizontal"],
  Both: ["vertical", "horizontal"],
}

test.describe("ScrollArea", () => {
  for (const mode of ["light", "dark"]) {
    for (const [story, orientations] of Object.entries(bars)) {
      test(`${story} draws only its bars, a 10px grab area and a thumb that grows on hover and press (${mode})`, async ({
        page,
      }) => {
        const card = await open(page, story, mode)
        await expect(
          card.locator("[data-slot=scroll-area-scrollbar]")
        ).toHaveCount(orientations.length)

        for (const o of orientations) {
          const b = bar(card, o)
          const thumb = thumbOf(b)
          expect(await thick(b, o)).toBe(10)
          expect(await thick(thumb, o)).toBe(4)
          const rest = await thumb.evaluate(
            (n) => getComputedStyle(n).backgroundColor
          )

          // The bar is seen at rest: its thumb against the area's own surface.
          const contrast = await thumb.evaluate((n) => {
            const c = document.createElement("canvas")
            c.width = c.height = 1
            const g = c.getContext("2d", { willReadFrequently: true })!
            const surface = getComputedStyle(
              n.closest("[data-slot=scroll-area]")!
            ).getPropertyValue("--card")
            const paint = (bg: string, fg?: string) => {
              g.clearRect(0, 0, 1, 1)
              g.fillStyle = bg
              g.fillRect(0, 0, 1, 1)
              if (fg) {
                g.fillStyle = fg
                g.fillRect(0, 0, 1, 1)
              }
              return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3)
            }
            const lum = (rgb: number[]) => {
              const [r, g2, b] = rgb.map((v) => {
                const x = v / 255
                return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
              })
              return 0.2126 * r + 0.7152 * g2 + 0.0722 * b
            }
            const probe = document.createElement("div")
            probe.style.color = surface
            document.body.append(probe)
            const bg = getComputedStyle(probe).color
            probe.remove()
            const a = lum(paint(bg))
            const b2 = lum(paint(bg, getComputedStyle(n).backgroundColor))
            return (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05)
          })
          expect(contrast).toBeGreaterThan(1.5)

          // Hover on the bar: 8px thick, darker.
          await b.scrollIntoViewIfNeeded()
          const box = (await b.boundingBox())!
          // Pictures load late and move the page: aim again while still at rest.
          await expect
            .poll(async () => {
              const now = await thick(thumb, o)
              if (now > 4) return now
              const at = (await b.boundingBox())!
              await page.mouse.move(at.x - 20, at.y - 20)
              await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2)
              return now
            })
            .toBe(8)
          const hover = await thumb.evaluate(
            (n) => getComputedStyle(n).backgroundColor
          )
          expect(hover).not.toBe(rest)
          expect(Number(/\/ ([\d.]+)\)/.exec(hover)?.[1])).toBeGreaterThan(
            Number(/\/ ([\d.]+)\)/.exec(rest)?.[1])
          )
          // The grab area does not change with the thumb.
          expect(await thick(b, o)).toBe(10)

          // Press on the thumb: stays 8px while held, even away from the bar.
          await page.mouse.down()
          await page.mouse.move(
            box.x + box.width / 2 + 60,
            box.y + box.height / 2 + 60
          )
          await settle(thumb)
          expect(await thick(thumb, o)).toBe(8)
          await page.mouse.up()

          await page.mouse.move(2, 2)
          await expect.poll(() => thick(thumb, o)).toBe(4)
        }
      })
    }
  }

  test("a bar is drawn only where there is overflow", async ({ page }) => {
    const card = await open(page, "Vertical")
    await card
      .locator("[data-slot=scroll-area]")
      .evaluate((n) => (n.style.height = "3000px"))
    await expect(card.locator("[data-slot=scroll-area-scrollbar]")).toHaveCount(
      0
    )
  })

  test("the edges fade on the axes that scroll, crisp at the true start and end", async ({
    page,
  }) => {
    for (const [story, axes] of [
      ["Vertical", { y: true, x: false }],
      ["Horizontal", { y: false, x: true }],
      ["Both", { y: true, x: true }],
    ] as const) {
      const card = await open(page, story)
      await scrollTo(card, 0)
      await expect
        .poll(async () => {
          const f = await fades(card)
          return [isZero(f.t), isZero(f.b), isZero(f.s), isZero(f.e)]
        }, story)
        .toEqual([true, !axes.y, true, !axes.x])
      await scrollTo(card, 0.5)
      await expect
        .poll(async () => {
          const f = await fades(card)
          return [isZero(f.t), isZero(f.b), isZero(f.s), isZero(f.e)]
        }, story)
        .toEqual([!axes.y, !axes.y, !axes.x, !axes.x])
      await scrollTo(card, 1)
      await expect
        .poll(async () => {
          const f = await fades(card)
          return [isZero(f.t), isZero(f.b), isZero(f.s), isZero(f.e)]
        }, story)
        .toEqual([!axes.y, true, !axes.x, true])
    }
  })

  test("right-to-left puts the vertical bar and the fades at the true start and end", async ({
    page,
  }) => {
    const card = await open(page, "RightToLeft")
    const area = (await card.locator("[data-slot=scroll-area]").boundingBox())!
    const v = (await bar(card, "vertical").boundingBox())!
    const h = (await bar(card, "horizontal").boundingBox())!
    // The vertical bar is on the inline end (the left), the corner square
    // beside the horizontal bar, which starts after it.
    expect(v.x - area.x).toBeLessThan(4)
    expect(h.x).toBeGreaterThanOrEqual(v.x + v.width - 1)

    // Start of the text is the right; the fade at the start is crisp there.
    await scrollTo(card, 0)
    await expect
      .poll(async () => {
        const f = await fades(card)
        return [isZero(f.s), isZero(f.e)]
      })
      .toEqual([true, false])
    const mask = await card
      .locator("[data-slot=scroll-area-viewport]")
      .evaluate((n) => getComputedStyle(n).maskImage)
    expect(mask).toContain("to left")
    await scrollTo(card, 1)
    await expect
      .poll(async () => {
        const f = await fades(card)
        return [isZero(f.s), isZero(f.e)]
      })
      .toEqual([false, true])
  })

  test("a ScrollBar added by hand still works and never doubles a bar", async ({
    page,
  }) => {
    const card = await open(page, "WithScrollBar")
    await expect(bar(card, "horizontal")).toHaveCount(1)
    await expect(bar(card, "vertical")).toHaveCount(1)
    expect(await thick(bar(card, "horizontal"), "horizontal")).toBe(10)
  })

  test("reduced motion drops the thumb's growth", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    const card = await open(page, "Vertical")
    const thumb = thumbOf(bar(card, "vertical"))
    expect(
      await thumb.evaluate((n) => getComputedStyle(n).transitionDuration)
    ).toBe("0s")
  })
})
