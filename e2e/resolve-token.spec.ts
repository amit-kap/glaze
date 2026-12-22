import { expect, test, type Page } from "@playwright/test"
import { ports } from "../playwright.config"
import { trackErrors } from "./helpers"

// resolveToken of @amit-kap/glaze/theme against the pixels Chrome paints.

type Mode = "light" | "dark"

const resolve = (page: Page, name: string, mode: Mode) =>
  page.evaluate(
    async ([name, mode]) => {
      const id = "/@id/@amit-kap/glaze/theme"
      const { resolveToken } = await import(/* @vite-ignore */ id)
      return resolveToken(name, mode) as string | null
    },
    [name, mode] as const
  )

/** The pixel on screen for a swatch of the token, over white. A `scope` puts
    the swatch in a `.light` or `.dark` part of the page. */
async function painted(page: Page, name: string, scope = "") {
  await page.evaluate(
    ([name, scope]) => {
      const host = document.createElement("div")
      host.id = "swatch"
      host.className = scope
      host.style.cssText =
        "position:fixed;top:0;left:0;z-index:2147483647;width:8px;height:8px;background:white"
      const fill = document.createElement("div")
      fill.style.cssText = `width:8px;height:8px;color:var(--foreground);background:var(${name})`
      host.append(fill)
      document.body.append(host)
    },
    [name, scope] as const
  )
  const png = await page.locator("#swatch").screenshot()
  return page.evaluate(async (base64) => {
    document.getElementById("swatch")!.remove()
    const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob()
    const context = new OffscreenCanvas(8, 8).getContext("2d")!
    context.drawImage(await createImageBitmap(blob), 0, 0)
    return [...context.getImageData(4, 4, 1, 1).data.slice(0, 3)]
  }, png.toString("base64"))
}

/** A hex colour as it looks over white. */
function overWhite(hex: string) {
  const [r, g, b, a = 255] = hex
    .slice(1)
    .match(/../g)!
    .map((pair) => Number.parseInt(pair, 16))
  return [r, g, b].map((c) => (c * a + 255 * (255 - a)) / 255)
}

async function expectPainted(page: Page, name: string, mode: Mode, scope = "") {
  const hex = await resolve(page, name, mode)
  expect(hex, `${name} in ${mode}`).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/)
  const pixel = await painted(page, name, scope)
  overWhite(hex!).forEach((channel, i) =>
    expect(
      Math.abs(channel - pixel[i]),
      `${name} in ${mode}: ${hex} against rgb(${pixel})`
    ).toBeLessThanOrEqual(1.5)
  )
  return hex!
}

const setRoot = (page: Page, dark: boolean, theme = "nova") =>
  page.evaluate(
    ([dark, theme]) => {
      document.documentElement.classList.toggle("dark", dark)
      document.documentElement.setAttribute("data-theme", theme)
    },
    [dark, theme] as const
  )

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto(`http://localhost:${ports.showcase}/#/button`)
  await expect(page.getByRole("button").first()).toBeVisible()
})

// var(), color-mix(), oklch(), relative colour, translucent and currentColor.
const tokens = [
  "--background",
  "--sunken",
  "--primary",
  "--border",
  "--tint",
  "--hover-fill",
  "--hover-fill-ink",
  "--ring",
  "--destructive",
]

test("gives the painted colour in both modes, whichever is on screen", async ({
  page,
}) => {
  const errors = trackErrors(page)
  const seen: Record<string, string> = {}
  for (const shown of ["light", "dark"] as const) {
    await setRoot(page, shown === "dark")
    for (const name of tokens) {
      // the mode on screen, against the page itself; the other one, against
      // a part of the page in that mode
      const other = shown === "light" ? "dark" : "light"
      for (const [mode, scope] of [
        [shown, ""],
        [other, other],
      ] as const) {
        const hex = await expectPainted(page, name, mode, scope)
        // one answer per mode, whichever mode the page is in
        const key = `${mode} ${name}`
        expect(seen[key] ?? hex, key).toBe(hex)
        seen[key] = hex
      }
    }
  }
  expect(seen["light --background"]).toBe("#FFFFFF")
  expect(seen["dark --background"]).toBe("#0A0A0A")
  expect(seen["light --sunken"]).not.toBe(seen["dark --sunken"])
  // translucent: the alpha is kept
  expect(seen["dark --border"]).toBe("#FFFFFF1A")
  expect(await resolve(page, "sunken", "light")).toBe(seen["light --sunken"])
  errors.expectNone()
})

test("follows a custom theme and an override on the root", async ({ page }) => {
  // the selectors a generated theme file has
  await page.addStyleTag({
    content: `
      [data-theme="acme"], [data-theme="acme"] .light { --background: oklch(0.95 0.05 90); --brand: #c01050; }
      [data-theme="acme"].dark, [data-theme="acme"] .dark { --background: lab(15% 20 -30); --brand: color(display-p3 1 0.2 0.4); }`,
  })
  const nova = await resolve(page, "--sunken", "light")
  await setRoot(page, false, "acme")
  expect(await resolve(page, "--brand", "light")).toBe("#C01050")
  for (const name of ["--sunken", "--brand", "--primary"]) {
    await expectPainted(page, name, "light")
    await expectPainted(page, name, "dark", "dark")
  }
  expect(await resolve(page, "--sunken", "light")).not.toBe(nova)

  // a value set on <html> wins in the mode on screen, as it does on the page
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--background", "#336699")
  )
  expect(await expectPainted(page, "--background", "light")).toBe("#336699")
  await expectPainted(page, "--sunken", "light")
})

test("gives null for what is not a colour, and leaves no element", async ({
  page,
}) => {
  const count = () => page.evaluate(() => document.body.children.length)
  const before = await count()
  expect(await resolve(page, "--no-such-token", "light")).toBeNull()
  expect(await resolve(page, "--space-base", "light")).toBeNull()
  expect(await resolve(page, "--space-base", "dark")).toBeNull()
  expect(await count()).toBe(before)
})
