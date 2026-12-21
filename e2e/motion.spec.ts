import { expect, test, type Page } from "@playwright/test"
import { ports } from "../playwright.config"
import { storiesRoute } from "./helpers"

const showcase = `http://localhost:${ports.showcase}/`
const studio = `http://localhost:${ports.studio}/`

// Motion rules (docs/development.md): the bigger the thing, the slower it
// moves; exits and closings are quicker than enters; every timing follows the
// theme's speeds; reduced motion keeps fades and drops movement. Durations are
// read from the animations and transitions the browser actually runs.

/** Every distinct duration (ms), rounded to 0.01, the target's animations and transitions run during `act`. */
async function run(
  page: Page,
  target: string,
  act: () => Promise<unknown>,
  kind?: "enter" | "exit" | string
) {
  await page.evaluate(
    ([target]) => {
      const seen = new Set<string>()
      const w = window as unknown as { __seen: Set<string>; __stop: boolean }
      w.__seen = seen
      w.__stop = false
      const tick = () => {
        for (const a of document.getAnimations()) {
          const el = (a.effect as KeyframeEffect | null)?.target
          if (!(el instanceof Element) || !el.matches(target)) continue
          const name =
            (a as CSSAnimation).animationName ??
            (a as CSSTransition).transitionProperty
          const ms =
            Math.round(Number(a.effect!.getTiming().duration) * 100) / 100
          seen.add(`${name}:${ms}`)
        }
        if (!w.__stop) requestAnimationFrame(tick)
      }
      tick()
    },
    [target]
  )
  await act()
  await page.waitForTimeout(900)
  const seen = await page.evaluate(() => {
    const w = window as unknown as { __seen: Set<string>; __stop: boolean }
    w.__stop = true
    return [...w.__seen]
  })
  return [
    ...new Set(
      seen
        .map((s) => s.split(":"))
        .filter(([name]) => !kind || name === kind)
        .map(([, ms]) => Number(ms))
    ),
  ]
}

/** What `--name` resolves to inside the element, as a transition duration in ms. */
const resolve = (page: Page, token: string, scope = "body") =>
  page.evaluate(
    ([token, scope]) => {
      const probe = document.createElement("div")
      document.querySelector(scope)!.appendChild(probe)
      probe.style.transitionDuration = `var(${token})`
      const ms = parseFloat(getComputedStyle(probe).transitionDuration) * 1000
      probe.remove()
      return Math.round(ms * 100) / 100
    },
    [token, scope]
  )

/** The name and duration (ms) of the infinite animation running on the first match. */
const loop = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector)!
    const a = el
      .getAnimations()
      .find((a) => a.effect!.getComputedTiming().iterations === Infinity)
    if (!a) return null
    return {
      name: (a as CSSAnimation).animationName,
      ms: Math.round(Number(a.effect!.getTiming().duration) * 100) / 100,
    }
  }, selector)

const caret = "[data-slot=input-otp-slot] .animate-loop-blink"
const loops = {
  spinner: { route: "spinner", selector: "[data-slot=spinner]" },
  skeleton: { route: "skeleton", selector: "[data-slot=skeleton]" },
  caret: { route: "input-otp/stories", selector: caret },
}

/** Open a loop's story and make it visible (the caret shows in a focused slot). */
async function openLoop(page: Page, name: keyof typeof loops) {
  await open(page, loops[name].route)
  if (name === "caret") {
    // The default story is full: clear the last digit so a slot is waiting
    await story(page).locator("input").first().focus()
    await page.keyboard.press("Backspace")
  }
  await expect(page.locator(loops[name].selector).first()).toBeVisible()
}

const loopTokens = {
  spinner: "--loop-spin-duration",
  skeleton: "--loop-pulse-duration",
  caret: "--loop-blink-duration",
} as const

const story = (page: Page, name = "Default") =>
  page.locator(`[data-story="${name}"]`)

async function open(page: Page, route: string) {
  // A fresh page each time: a popup left open by an earlier step would block it
  await page.goto("about:blank")
  await page.goto(`${showcase}#/${storiesRoute(route)}`)
  await expect(story(page)).toBeVisible()
}

test.describe("Motion", () => {
  test("a dialog opens and closes slower than a menu", async ({ page }) => {
    await open(page, "dropdown-menu")
    const menuEnter = await run(
      page,
      "[data-slot=dropdown-menu-content]",
      async () => {
        // By keyboard: this page also holds always-open static menus, whose
        // overlays sit over the trigger
        await story(page).getByRole("button").first().focus()
        await page.keyboard.press("Enter")
      },
      "enter"
    )
    await open(page, "dialog")
    const dialogEnter = await run(
      page,
      "[data-slot=dialog-content]",
      () => story(page).getByRole("button").first().click(),
      "enter"
    )
    const dialogExit = await run(
      page,
      "[data-slot=dialog-content]",
      () => page.keyboard.press("Escape"),
      "exit"
    )
    expect(menuEnter).toEqual([100])
    expect(dialogEnter).toEqual([200])
    expect(dialogExit).toEqual([150])
  })

  test("a tooltip fades at the fastest speed", async ({ page }) => {
    await open(page, "tooltip")
    const enter = await run(
      page,
      "[data-slot=tooltip-content]",
      () => story(page).getByRole("button").first().hover(),
      "enter"
    )
    const exit = await run(
      page,
      "[data-slot=tooltip-content]",
      () => page.mouse.move(2, 2),
      "exit"
    )
    expect(enter).toEqual([100])
    expect(exit).toEqual([75])
  })

  test("a collapsible closes faster than it opens", async ({ page }) => {
    await open(page, "collapsible")
    const trigger = story(page).locator("[data-slot=collapsible-trigger]")
    const opening = await run(
      page,
      "[data-slot=collapsible-content]",
      () => trigger.first().click(),
      "height"
    )
    const closing = await run(
      page,
      "[data-slot=collapsible-content]",
      () => trigger.first().click(),
      "height"
    )
    expect(opening).toEqual([200])
    expect(closing).toEqual([150])
  })

  test("an accordion closes faster than it opens", async ({ page }) => {
    await open(page, "accordion")
    const trigger = story(page).locator("[data-slot=accordion-trigger]").nth(1)
    const opening = await run(
      page,
      "[data-slot=accordion-content]",
      () => trigger.click(),
      "accordion-down"
    )
    const closing = await run(
      page,
      "[data-slot=accordion-content]",
      () => trigger.click(),
      "accordion-up"
    )
    expect(opening).toEqual([200])
    expect(closing).toEqual([150])
  })

  test("a sidebar closes faster than it opens, with its content in step", async ({
    page,
  }) => {
    await open(page, "sidebar")
    const trigger = story(page).locator("[data-slot=sidebar-trigger]").first()
    const targets = "[data-slot=sidebar-gap], [data-slot=sidebar-container]"
    const closing = await run(page, targets, () => trigger.click(), "width")
    const opening = await run(page, targets, () => trigger.click(), "width")
    expect(closing).toEqual([150])
    expect(opening).toEqual([200])
    // A menu button resizes with the sidebar, so it keeps the same pace.
    const button = "[data-sidebar=menu-button]"
    expect(await run(page, button, () => trigger.click(), "width")).toEqual([
      150,
    ])
    expect(await run(page, button, () => trigger.click(), "width")).toEqual([
      200,
    ])
  })

  test("the fixed timings follow the theme's speeds", async ({ page }) => {
    await open(page, "drawer")
    const timings = {
      "--toast-duration": 250,
      "--toast-stack-duration": 500,
      "--message-scroller-duration": 400,
      "--drawer-duration": 450,
      "--drawer-release-duration": 400,
      "--navigation-menu-duration": 350,
    }
    for (const [token, ms] of Object.entries(timings))
      expect(await resolve(page, token)).toBe(ms)

    // A speed set on a themed element re-derives them there.
    await page.evaluate(() => {
      const frame = document.createElement("div")
      frame.id = "frame"
      frame.dataset.theme = "nova"
      frame.style.setProperty("--motion-slow", "600ms")
      frame.style.setProperty("--motion-moderate", "400ms")
      document.body.appendChild(frame)
    })
    expect(await resolve(page, "--drawer-duration", "#frame")).toBe(900)
    expect(await resolve(page, "--drawer-release-duration", "#frame")).toBe(800)
    expect(await resolve(page, "--toast-stack-duration", "#frame")).toBe(1000)
    expect(await resolve(page, "--toast-duration", "#frame")).toBe(500)
    expect(await resolve(page, "--message-scroller-duration", "#frame")).toBe(
      800
    )
    expect(await resolve(page, "--navigation-menu-duration", "#frame")).toBe(
      700
    )
    // A theme that sets one outright keeps its value.
    await page.evaluate(() =>
      document
        .getElementById("frame")!
        .style.setProperty("--drawer-duration", "123ms")
    )
    expect(await resolve(page, "--drawer-duration", "#frame")).toBe(123)
  })

  test("a changed --motion-slow changes the drawer", async ({ page }) => {
    await open(page, "drawer")
    const popup = "[data-slot=drawer-popup]"
    const opening = () =>
      run(
        page,
        popup,
        () => story(page).getByRole("button").first().click(),
        "transform"
      )
    expect(await opening()).toEqual([450])
    await page.keyboard.press("Escape")
    await page.locator(popup).waitFor({ state: "detached" })
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--motion-slow", "600ms")
    )
    expect(await opening()).toEqual([900])
  })

  test("Studio's motion choice changes the fixed timings in its preview", async ({
    page,
  }) => {
    await page.goto(`${studio}#/edit`)
    const frame = "[data-theme=nova][data-density]"
    await expect(page.locator(frame)).toBeVisible()
    expect(await resolve(page, "--drawer-duration", frame)).toBe(450)
    await page.getByRole("radio", { name: "Subtle" }).click()
    expect(await resolve(page, "--drawer-duration", frame)).toBe(270)
    expect(await resolve(page, "--toast-duration", frame)).toBe(150)
    expect(await resolve(page, "--toast-stack-duration", frame)).toBe(300)
    expect(await resolve(page, "--navigation-menu-duration", frame)).toBe(210)
    expect(await resolve(page, "--message-scroller-duration", frame)).toBe(240)
    // The toolbar and panel keep the studio's own speeds.
    expect(await resolve(page, "--drawer-duration")).toBe(450)
  })

  test("the looping marks take their cycle from a token", async ({ page }) => {
    // Nova's cycles equal what Tailwind and tw-animate used to hard-code.
    const nova = { spinner: 1000, skeleton: 2000, caret: 1250 }
    for (const name of Object.keys(loops) as (keyof typeof loops)[]) {
      await openLoop(page, name)
      const sel = loops[name].selector
      expect((await loop(page, sel))?.ms).toBe(nova[name])
      expect(await resolve(page, loopTokens[name])).toBe(nova[name])
      // The token follows the theme's ambient cycle.
      await page.evaluate(() =>
        document.documentElement.style.setProperty("--motion-ambient", "3200ms")
      )
      expect((await loop(page, sel))?.ms).toBe(nova[name] * 2)
    }
  })

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" })

    test("handles the looping marks alike: movement stops, fades keep running", async ({
      page,
    }) => {
      // A spin is movement, so it gives way to the pulse fade (still a sign
      // of loading); the pulse and the blink are fades and run as usual.
      await openLoop(page, "spinner")
      expect(await loop(page, loops.spinner.selector)).toEqual({
        name: "loop-pulse",
        ms: 2000,
      })
      expect(await resolve(page, loopTokens.spinner)).toBe(0)
      await openLoop(page, "skeleton")
      expect(await loop(page, loops.skeleton.selector)).toEqual({
        name: "loop-pulse",
        ms: 2000,
      })
      await openLoop(page, "caret")
      expect(await loop(page, loops.caret.selector)).toEqual({
        name: "loop-blink",
        ms: 1250,
      })
    })

    test("keeps the fades and drops the movement", async ({ page }) => {
      await open(page, "dialog")
      const enter = await run(
        page,
        "[data-slot=dialog-content]",
        () => story(page).getByRole("button").first().click(),
        "enter"
      )
      const exit = await run(
        page,
        "[data-slot=dialog-content]",
        () => page.keyboard.press("Escape"),
        "exit"
      )
      expect(enter).toEqual([200])
      expect(exit).toEqual([150])
      // The zoom half of the enter keyframes is neutral.
      await open(page, "collapsible")
      const trigger = story(page).locator("[data-slot=collapsible-trigger]")
      const content = "[data-slot=collapsible-content]"
      expect(await run(page, content, () => trigger.first().click())).toEqual(
        []
      )
      expect(await run(page, content, () => trigger.first().click())).toEqual(
        []
      )
      for (const token of [
        "--duration-moderate",
        "--duration-close-moderate",
        "--drawer-duration",
        "--toast-duration",
        "--toast-stack-duration",
        "--navigation-menu-duration",
        "--message-scroller-duration",
      ])
        expect(await resolve(page, token)).toBe(0)
      expect(await resolve(page, "--duration-fade-moderate")).toBe(200)
      expect(await resolve(page, "--duration-exit-moderate")).toBe(150)
    })
  })
})
