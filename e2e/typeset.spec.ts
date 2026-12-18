import { expect, test, type Page } from "@playwright/test"

import { ports } from "../playwright.config"
import { revealPrefix } from "../apps/storybook/src/examples/typeset/stream"
import { streamCheck } from "./typeset-stream"

const showcase = `http://localhost:${ports.showcase}/`

async function open(page: Page, mode: "light" | "dark" = "light") {
  await page.goto(`${showcase}#/typeset`)
  await page.evaluate(
    (mode) =>
      document.documentElement.classList.toggle("dark", mode === "dark"),
    mode
  )
  await expect(page.locator('[data-story="Default"] .typeset')).toBeVisible()
}

// `typeset`: markdown text styles. Streamed text must never move what is
// already on screen; type and space come from tokens; a part can opt out.
test.describe("typeset: streaming", () => {
  const cases = [
    {
      name: "comfortable",
      cls: "typeset",
      dir: "ltr",
      width: 576,
      source: "Default",
      mode: "light",
    },
    {
      name: "compact, dark",
      cls: "typeset-compact",
      dir: "ltr",
      width: 448,
      source: "Default",
      mode: "dark",
    },
    {
      name: "narrow, so lines wrap more",
      cls: "typeset",
      dir: "ltr",
      width: 280,
      source: "Default",
      mode: "light",
    },
    {
      name: "right to left",
      cls: "typeset",
      dir: "rtl",
      width: 576,
      source: "RightToLeft",
      mode: "light",
    },
  ] as const

  for (const c of cases) {
    test(`a long reply streams without moving anything already drawn: ${c.name}`, async ({
      page,
    }) => {
      test.setTimeout(90_000)
      await open(page, c.mode)
      const result = await page.evaluate(streamCheck, {
        reveal: revealPrefix.toString(),
        source: `[data-story="${c.source}"] .typeset`,
        repeat: 2,
        className: c.cls,
        dir: c.dir,
        width: c.width,
      })
      // a long reply, with every kind of element in it
      expect(result.steps).toBeGreaterThan(450)
      expect(result.elements).toBeGreaterThan(100)
      // tolerance 0: every block keeps its top, start and width, a finished
      // block keeps its height, and every word of a finished line keeps its
      // place (see typeset-stream.ts for what right-to-left allows)
      expect(result.moves, JSON.stringify(result.moves, null, 1)).toEqual([])
      expect(result.pageScrollsSideways).toBe(false)
    })
  }

  // The check above must be able to fail: a rule that re-wraps or re-measures
  // earlier text is caught.
  test("the streaming check catches a rule that moves earlier text", async ({
    page,
  }) => {
    await open(page)
    await page.addStyleTag({ content: ".typeset p { text-wrap: balance }" })
    const result = await page.evaluate(streamCheck, {
      reveal: revealPrefix.toString(),
      source: '[data-story="Default"] .typeset',
      repeat: 1,
      className: "typeset",
      dir: "ltr",
      width: 576,
    })
    expect(result.moves.length).toBeGreaterThan(0)
  })

  test("a list that turns loose does not move its earlier items", async ({
    page,
  }) => {
    await open(page)
    const boxes = await page.evaluate(() => {
      const host = document.createElement("div")
      host.className = "typeset"
      host.style.cssText = "position:absolute;inset:0;inline-size:400px"
      document.body.append(host)
      const items = [
        "One item",
        "Another item that is long enough to wrap onto a second line in a narrow box",
        "Last",
      ]
      const measure = () =>
        Array.from(host.querySelectorAll("li")).map((li) => {
          const r = li.getBoundingClientRect()
          return [r.top, r.height]
        })
      host.innerHTML = `<p>Intro</p><ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`
      const tight = measure()
      host.innerHTML = `<p>Intro</p><ul>${items.map((t) => `<li><p>${t}</p></li>`).join("")}</ul>`
      const loose = measure()
      host.remove()
      return { tight, loose }
    })
    expect(boxes.loose).toEqual(boxes.tight)
  })
})

test.describe("typeset: style", () => {
  test("type, weight and space come from the tokens", async ({ page }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="Default"] .typeset'
      ) as HTMLElement
      // what a token resolves to, in pixels
      const px = (token: string) => {
        const probe = document.createElement("div")
        probe.style.fontSize = `var(${token})`
        root.append(probe)
        const v = parseFloat(getComputedStyle(probe).fontSize)
        probe.remove()
        return v
      }
      const size = (sel: string) =>
        parseFloat(getComputedStyle(root.querySelector(sel)!).fontSize)
      const weight = (sel: string) =>
        getComputedStyle(root.querySelector(sel)!).fontWeight
      const all = Array.from(root.querySelectorAll("*")).filter(
        (el) => !el.closest("pre, table, svg")
      )
      return {
        tokens: {
          micro: px("--type-micro"),
          caption: px("--type-caption"),
          body: px("--type-body"),
          title: px("--type-title"),
          heading: px("--type-heading"),
          display: px("--type-display"),
        },
        sizes: {
          h1: size("h1"),
          h2: size("h2"),
          h3: size("h3"),
          h4: size("h4"),
          h5: size("h5"),
          h6: size("h6"),
          p: size("p"),
          code: size("p code"),
          pre: size("pre"),
          td: size("td"),
        },
        weights: {
          normal: getComputedStyle(root).fontWeight,
          h1: weight("h1"),
          h3: weight("h3"),
          h5: weight("h5"),
          strong: weight("strong"),
          th: weight("th"),
        },
        weightTokens: [
          "--weight-normal",
          "--weight-medium",
          "--weight-strong",
        ].map((t) => getComputedStyle(root).getPropertyValue(t).trim()),
        // never uppercase, never letter-spaced, never balanced
        text: all.flatMap((el) => {
          const s = getComputedStyle(el)
          const bad = []
          if (s.textTransform !== "none") bad.push("text-transform")
          if (s.letterSpacing !== "normal" && s.letterSpacing !== "0px")
            bad.push("letter-spacing")
          if (s.textWrapStyle !== "auto") bad.push("text-wrap-style")
          return bad.map((b) => `${el.tagName} ${b}`)
        }),
        // space only above: no margin or padding below, and every gap on the 4px grid
        below: all.flatMap((el) => {
          const s = getComputedStyle(el)
          return parseFloat(s.marginBlockEnd) !== 0
            ? [`${el.tagName} margin-bottom ${s.marginBlockEnd}`]
            : []
        }),
        offGrid: all.flatMap((el) => {
          const s = getComputedStyle(el)
          const bad = []
          const m = parseFloat(s.marginBlockStart)
          if (m % 4 !== 0) bad.push(`${el.tagName} margin-top ${m}`)
          const lh = parseFloat(s.lineHeight)
          if (!el.closest("code,kbd") && lh % 4 !== 0)
            bad.push(`${el.tagName} line-height ${lh}`)
          return bad
        }),
      }
    })
    const t = out.tokens
    expect(out.sizes).toEqual({
      h1: t.heading,
      h2: t.title,
      h3: t.body,
      h4: t.body,
      h5: t.body,
      h6: t.body,
      p: t.body,
      code: t.caption,
      pre: t.caption,
      td: t.body,
    })
    expect(out.weights).toEqual({
      normal: out.weightTokens[0],
      h1: out.weightTokens[2],
      h3: out.weightTokens[2],
      h5: out.weightTokens[1],
      strong: out.weightTokens[2],
      th: out.weightTokens[2],
    })
    expect(out.text).toEqual([])
    expect(out.below).toEqual([])
    expect(out.offGrid).toEqual([])
  })

  test("compact takes the next size down and tighter space", async ({
    page,
  }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const comfortable = document.querySelector(
        '[data-story="Default"] .typeset'
      ) as HTMLElement
      const compact = document.querySelector(
        '[data-story="Compact"] .typeset-compact'
      ) as HTMLElement
      const size = (root: HTMLElement, sel: string) =>
        parseFloat(getComputedStyle(root.querySelector(sel)!).fontSize)
      const gap = (root: HTMLElement) =>
        parseFloat(
          getComputedStyle(root.querySelector("blockquote + p")!)
            .marginBlockStart
        )
      const lh = (root: HTMLElement) =>
        parseFloat(getComputedStyle(root.querySelector("p")!).lineHeight)
      return {
        a: [
          size(comfortable, "h1"),
          size(comfortable, "h2"),
          size(comfortable, "h3"),
          size(comfortable, "p"),
          gap(comfortable),
          lh(comfortable),
        ],
        b: [
          size(compact, "h1"),
          size(compact, "h2"),
          size(compact, "h3"),
          size(compact, "p"),
          gap(compact),
          lh(compact),
        ],
      }
    })
    expect(out.a).toEqual([20, 16, 14, 14, 12, 20])
    expect(out.b).toEqual([16, 14, 12, 12, 8, 16])
  })

  test("compact density keeps the text and shrinks the to-do box", async ({
    page,
  }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const read = (story: string) => {
        const root = document.querySelector(
          `[data-story="${story}"] .typeset`
        ) as HTMLElement
        const box = root
          .querySelector("input[type=checkbox]")!
          .getBoundingClientRect()
        return [
          parseFloat(getComputedStyle(root.querySelector("p")!).fontSize),
          box.width,
        ]
      }
      return {
        comfortable: read("Default"),
        compact: read("UnderCompactDensity"),
      }
    })
    expect(out.comfortable).toEqual([14, 16])
    expect(out.compact).toEqual([14, 14])
  })

  test("a utility on an element wins over typeset", async ({ page }) => {
    await open(page)
    const size = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="Default"] .typeset'
      ) as HTMLElement
      const p = document.createElement("p")
      p.className = "text-heading font-medium"
      p.textContent = "x"
      root.append(p)
      const s = getComputedStyle(p)
      const out = [parseFloat(s.fontSize), s.fontWeight]
      const h = parseFloat(getComputedStyle(document.documentElement).fontSize)
      p.remove()
      return { out, h }
    })
    expect(size.out[0]).toBe(20)
    expect(size.out[1]).toBe("500")
  })

  test("to-dos hang in the indent, level with their first line, with or without the class", async ({
    page,
  }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="Default"] .typeset'
      ) as HTMLElement
      return Array.from(root.querySelectorAll("li"))
        .filter((li) => li.querySelector(":scope > input[type=checkbox]"))
        .map((li) => {
          const box = li.querySelector("input")!.getBoundingClientRect()
          const row = li.getBoundingClientRect()
          const line = parseFloat(getComputedStyle(li).lineHeight)
          const ul = li.parentElement!.getBoundingClientRect()
          return {
            withClass: li.classList.contains("task-list-item"),
            marker: getComputedStyle(li).listStyleType,
            offCentre: Math.abs(
              box.top + box.height / 2 - (row.top + line / 2)
            ),
            // the box sits in the list's own indent, before the text
            inIndent: box.left >= ul.left && box.right <= row.left,
          }
        })
    })
    expect(out.some((o) => o.withClass)).toBe(true)
    expect(out.some((o) => !o.withClass)).toBe(true)
    for (const o of out) {
      expect(o.marker).toBe("none")
      expect(o.offCentre).toBeLessThanOrEqual(0.5)
      expect(o.inIndent).toBe(true)
    }
  })

  test("links are underlined and show focus", async ({ page }) => {
    await open(page)
    const link = page.locator('[data-story="Default"] .typeset a').first()
    expect(
      await link.evaluate((a) => getComputedStyle(a).textDecorationLine)
    ).toBe("underline")
    await link.focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    const outline = await link.evaluate((a) => {
      const s = getComputedStyle(a)
      return [s.outlineStyle, s.outlineWidth, a.matches(":focus-visible")]
    })
    expect(outline).toEqual(["solid", "1px", true])
  })

  test("a wide table scrolls inside its own box, not the page", async ({
    page,
  }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="WideTable"] .typeset'
      ) as HTMLElement
      const table = root.querySelector("table")!
      const heads = Array.from(table.querySelectorAll("th")).map(
        (c) => c.getBoundingClientRect().left
      )
      const cells = Array.from(
        table.querySelectorAll("tbody tr:first-child td")
      ).map((c) => c.getBoundingClientRect().left)
      return {
        scrolls: table.scrollWidth > table.clientWidth + 100,
        pageWide:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        boxWidth:
          table.getBoundingClientRect().width <=
          root.getBoundingClientRect().width,
        aligned: heads.every((x, i) => x === cells[i]),
        columns: heads.length,
      }
    })
    expect(out).toEqual({
      scrolls: true,
      pageWide: false,
      boxWidth: true,
      aligned: true,
      columns: 7,
    })
  })

  test("not-typeset leaves a part alone", async ({ page }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="OptOut"] .typeset'
      ) as HTMLElement
      const inside = root.querySelector("ul.not-typeset")!
      const sib = root.querySelector("p code")!
      return {
        styledCode:
          getComputedStyle(sib).backgroundColor !== "rgba(0, 0, 0, 0)",
        list: getComputedStyle(inside).listStyleType,
        itemGap: getComputedStyle(inside.querySelectorAll("li")[1])
          .marginBlockStart,
        // the code block inside keeps its own look: typeset gives <pre> a
        // muted fill, and none of it reaches this one
        pre: getComputedStyle(root.querySelector(".not-typeset pre")!)
          .backgroundColor,
        // the part itself still sits in the flow of space
        partGap: getComputedStyle(root.querySelector("div.not-typeset")!)
          .marginBlockStart,
      }
    })
    expect(out).toEqual({
      styledCode: true,
      list: "none",
      itemGap: "0px",
      pre: "rgba(0, 0, 0, 0)",
      partGap: "12px",
    })
  })

  test("right to left mirrors the quote bar, the indent and the to-do box", async ({
    page,
  }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="RightToLeft"] .typeset'
      ) as HTMLElement
      const bq = getComputedStyle(root.querySelector("blockquote")!)
      const ol = getComputedStyle(root.querySelector("ol")!)
      const box = root
        .querySelector("input[type=checkbox]")!
        .getBoundingClientRect()
      const li = root
        .querySelector("input[type=checkbox]")!
        .parentElement!.getBoundingClientRect()
      return {
        bar: [bq.borderRightWidth, bq.borderLeftWidth],
        indent: [ol.paddingRight, ol.paddingLeft],
        boxOnRight: box.left >= li.right,
        code: getComputedStyle(root.querySelector("pre")!).direction,
        wide:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      }
    })
    expect(out).toEqual({
      bar: ["2px", "0px"],
      indent: ["24px", "0px"],
      boxOnRight: true,
      code: "ltr",
      wide: false,
    })
  })

  test("a chat reply sits inside a Message", async ({ page }) => {
    await open(page)
    const out = await page.evaluate(() => {
      const root = document.querySelector(
        '[data-story="InAMessage"] .typeset'
      ) as HTMLElement
      const bubble = root.closest("[data-slot=bubble-content]")!
      return {
        inBubble: !!bubble,
        fits: root.scrollWidth <= root.clientWidth,
        size: parseFloat(getComputedStyle(root.querySelector("p")!).fontSize),
        lineHeight: getComputedStyle(root.querySelector("p")!).lineHeight,
      }
    })
    expect(out).toEqual({
      inBubble: true,
      fits: true,
      size: 14,
      lineHeight: "20px",
    })
  })
})
