import { expect, test, type Locator, type Page } from "@playwright/test"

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

  // Code reads left to right in any language (decision 55): the characters of
  // each line run from left to right, and the first one is in view.
  const codeOrder = (locator: Locator) =>
    locator.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      const chars: DOMRect[] = []
      let node: Node | null
      while ((node = walker.nextNode())) {
        for (let i = 0; i < node.textContent!.length; i++) {
          if (!node.textContent![i].trim()) continue
          range.setStart(node, i)
          range.setEnd(node, i + 1)
          chars.push(range.getBoundingClientRect())
        }
      }
      const reversed = chars.some((c, i) => {
        const prev = chars[i - 1]
        return prev && Math.abs(c.top - prev.top) < 2 && c.left < prev.left
      })
      const startShows =
        chars[0].left >= box.left - 1 && chars[0].right <= box.right + 1
      return { reversed, startShows }
    })
  const leftToRight = { reversed: false, startShows: true }

  const openRtl = async (page: Page, route: string) => {
    await page.setViewportSize({ width: 768, height: 900 })
    await page.goto(`${showcase}#/${route}`)
    await page.evaluate(() => {
      document.documentElement.dir = "rtl"
    })
  }

  test("a component page's code reads left to right", async ({ page }) => {
    await openRtl(page, "button")
    const importLine = page.getByTestId("import-line").locator("pre")
    expect(await codeOrder(importLine)).toEqual(leftToRight)
    const code = page.getByTestId("playground-code").locator("pre")
    expect(await codeOrder(code)).toEqual(leftToRight)
    await page.getByRole("button", { name: "About Glaze" }).click()
    const install = page.getByText("npx @amit-kap/glaze init")
    expect(await codeOrder(install)).toEqual(leftToRight)
  })

  test("a story's label code reads left to right", async ({ page }) => {
    await openRtl(page, storiesRoute("button"))
    const labels = page.getByTestId("story-label").locator("code")
    await expect(labels.first()).toBeVisible()
    for (const label of await labels.all())
      expect(await codeOrder(label)).toEqual(leftToRight)
  })

  test("token names read left to right", async ({ page }) => {
    await openRtl(page, "colors")
    const name = page.locator("code", { hasText: "--primary" }).first()
    expect(await codeOrder(name)).toEqual(leftToRight)
  })

  test("a KbdGroup shows its keys in the order written", async ({ page }) => {
    await openRtl(page, storiesRoute("kbd"))
    const group = page.locator("[data-slot=kbd-group]").first()
    await expect(group).toBeVisible()
    /** The keys as they stand from left to right. */
    const shown = () =>
      group.evaluate((el) =>
        [...el.querySelectorAll("[data-slot=kbd]")]
          .sort(
            (a, b) =>
              a.getBoundingClientRect().left - b.getBoundingClientRect().left
          )
          .map((key) => key.textContent)
      )
    const written = await group.locator("[data-slot=kbd]").allTextContents()
    expect(written.length).toBeGreaterThan(1)
    for (const each of await page.locator("[data-slot=kbd-group]").all()) {
      const lefts = await each
        .locator("[data-slot=kbd]")
        .evaluateAll((keys) =>
          keys.map((key) => key.getBoundingClientRect().left)
        )
      expect(lefts).toEqual([...lefts].sort((a, b) => a - b))
    }

    // A caller's own `dir` wins.
    await group.evaluate((el) => el.setAttribute("dir", "rtl"))
    expect(await shown()).toEqual([...written].reverse())
    await group.evaluate((el) => el.setAttribute("dir", "ltr"))
    expect(await shown()).toEqual(written)

    // A left-to-right part of a right-to-left page keeps the order too.
    await group.evaluate((el) => {
      el.removeAttribute("dir")
      el.parentElement!.setAttribute("dir", "ltr")
    })
    expect(await shown()).toEqual(written)

    // The group keeps the page's direction, so a margin on its start side
    // (`ms-auto`) stays on the right.
    await group.evaluate((el) => el.parentElement!.removeAttribute("dir"))
    await expect(group).toHaveCSS("direction", "rtl")
  })

  test("a Kbd draws a lone bracket as written", async ({ page }) => {
    await openRtl(page, storiesRoute("kbd"))
    const key = page.locator("[data-slot=kbd]").first()
    await expect(key).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    /**
     * What is painted: the DOM text stays the same when a glyph is mirrored.
     * The key stays in one place, so two shots differ only by their glyphs.
     */
    const paint = async (text: string, pageDir: string, keyDir?: string) => {
      await key.evaluate(
        (el, { text, pageDir, keyDir }) => {
          document.documentElement.dir = pageDir
          if (keyDir) el.setAttribute("dir", keyDir)
          else el.removeAttribute("dir")
          Object.assign((el as HTMLElement).style, {
            position: "fixed",
            top: "0",
            left: "0",
            zIndex: "100",
          })
          el.querySelector("[data-slot=label]")!.textContent = text
        },
        { text, pageDir, keyDir }
      )
      return (await key.screenshot()).toString("base64")
    }

    // The shots can tell a pair apart.
    expect(await paint("[", "ltr")).not.toBe(await paint("]", "ltr"))
    for (const text of ["[", "]", "(", "<", "Ctrl+["])
      expect(await paint(text, "rtl"), text).toBe(await paint(text, "ltr"))

    // A caller's own `dir` wins.
    expect(await paint("[", "rtl", "rtl")).toBe(await paint("]", "ltr"))
    // Hebrew still reads right to left.
    expect(await paint("מקש (א)", "rtl")).toBe(
      await paint("מקש (א)", "rtl", "rtl")
    )
  })
})
