import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { storiesRoute, trackErrors } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`

// Components a right-to-left site renders. Each page of the showcase is
// measured under dir="ltr" and dir="rtl": every inline-axis box property
// must swap sides, and nothing may overflow sideways.
const components = [
  "button",
  "badge",
  "card",
  "separator",
  "field",
  "label",
  "input",
  "textarea",
  "select",
  "checkbox",
  "switch",
  "breadcrumb",
  "pagination",
  "carousel",
]

type Box = Record<string, number | string>

async function measure(page: Page, dir: "ltr" | "rtl") {
  await page.evaluate((d) => {
    document.documentElement.dir = d
  }, dir)
  return page.evaluate(() => {
    const out: Record<string, Box> = {}
    document.querySelectorAll("[data-slot]").forEach((el, i) => {
      // a Sidebar is placed by its `side`, which is physical
      if (el.closest("[data-slot=sidebar-container]")) return
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const parent = el.parentElement!.getBoundingClientRect()
      out[`${i}:${el.getAttribute("data-slot")}`] = {
        pl: Math.round(parseFloat(s.paddingLeft)),
        pr: Math.round(parseFloat(s.paddingRight)),
        ml: Math.round(parseFloat(s.marginLeft)),
        mr: Math.round(parseFloat(s.marginRight)),
        bl: Math.round(parseFloat(s.borderLeftWidth)),
        br: Math.round(parseFloat(s.borderRightWidth)),
        // inline-start and -end distance to the parent, for icons and thumbs
        gapLeft: Math.round(r.left - parent.left),
        gapRight: Math.round(parent.right - r.right),
        w: Math.round(r.width),
      }
    })
    return out
  })
}

test.describe("RTL", () => {
  for (const name of components) {
    test(`${name} mirrors under dir=rtl`, async ({ page }) => {
      const tracked = trackErrors(page)
      await page.goto(`${showcase}#/${storiesRoute(name)}`)
      await page.waitForSelector("[data-slot]")
      await page.waitForTimeout(300)
      // Flip once first: after a partial layout Chrome can report an auto
      // margin as 0, and a change of direction lays the whole page out again.
      await measure(page, "rtl")
      const ltr = await measure(page, "ltr")
      const rtl = await measure(page, "rtl")

      // Box properties that are physical swap sides; logical ones swap by
      // themselves. A property that does not swap is a physical class.
      const broken: string[] = []
      for (const [key, a] of Object.entries(ltr)) {
        const b = rtl[key]
        if (!b || a.w !== b.w) continue
        for (const [l, r] of [
          ["pl", "pr"],
          ["ml", "mr"],
          ["bl", "br"],
        ]) {
          if (a[l] !== b[r] || a[r] !== b[l]) {
            broken.push(`${key} ${l}/${r}: ${a[l]}/${a[r]} -> ${b[l]}/${b[r]}`)
          }
        }
      }
      expect(broken, broken.join("\n")).toEqual([])

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      )
      expect(overflow).toBe(false)
      tracked.expectNone()
    })
  }

  test("icons, chevron and switch thumb sit on the mirrored side", async ({
    page,
  }) => {
    await page.goto(`${showcase}#/select/stories`)
    const pos = async (sel: string, dir: "ltr" | "rtl") => {
      await page.evaluate((d) => (document.documentElement.dir = d), dir)
      await page.waitForTimeout(500) // let transitions settle
      return page
        .locator(sel)
        .first()
        .evaluate((el) => {
          const r = el.getBoundingClientRect()
          const p = el.parentElement!.getBoundingClientRect()
          return (r.left + r.width / 2 - p.left) / p.width
        })
    }
    await page.waitForSelector("[data-slot=select-icon]")
    expect(await pos("[data-slot=select-icon]", "ltr")).toBeGreaterThan(0.5)
    expect(await pos("[data-slot=select-icon]", "rtl")).toBeLessThan(0.5)

    await page.goto(`${showcase}#/switch/stories`)
    await page.waitForSelector("[data-slot=switch-thumb][data-checked]")
    const thumb = "[data-slot=switch-thumb][data-checked]"
    expect(await pos(thumb, "ltr")).toBeGreaterThan(0.5)
    expect(await pos(thumb, "rtl")).toBeLessThan(0.5)
  })

  test("gradient editor mirrors under dir=rtl", async ({ page }) => {
    await page.goto(`${showcase}#/gradient-editor/stories`)
    await page.waitForSelector("[data-slot=gradient-editor-track]")
    const editor = page.locator("[data-slot=gradient-editor]").first()
    const center = async () => {
      const track = (await editor
        .locator("[data-slot=gradient-editor-track]")
        .boundingBox())!
      const handle = (await editor
        .locator("[data-slot=gradient-editor-stop]")
        .first()
        .boundingBox())!
      return {
        trackMid: track.x + track.width / 2,
        handleMid: handle.x + handle.width / 2,
      }
    }
    await measure(page, "rtl")
    await measure(page, "ltr")
    const ltr = await center()
    await measure(page, "rtl")
    const rtl = await center()
    expect(ltr.handleMid).toBeLessThan(ltr.trackMid)
    expect(rtl.handleMid).toBeGreaterThan(rtl.trackMid)
  })

  test("gradient editor keeps focus when stops cross", async ({ page }) => {
    await page.goto(`${showcase}#/gradient-editor/stories`)
    const handle = page.locator("[data-slot=gradient-editor-stop]").first()
    await handle.focus()
    await page.keyboard.press("ArrowRight")
    await expect(handle).toBeFocused()
  })
})
