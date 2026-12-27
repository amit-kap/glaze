import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { parseColor, relativeLuminance, rgbaToOklch } from "./color"
import { readThemeCss } from "./generate"

const nova = readThemeCss(
  readFileSync(new URL("../styles/themes/nova.css", import.meta.url), "utf8")
)

const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

describe.each(["--mark-1", "--mark-2"])("%s", (token) => {
  const value = nova.light.get(token)!

  it("is one value for light and dark", () => {
    expect(value).toBeDefined()
    expect(nova.dark.get(token)).toBe(value)
  })

  // Marks lie over content of any lightness.
  it("has 3:1 or more on white and on black", () => {
    const luminance = relativeLuminance(parseColor(value)!)
    expect(contrast(luminance, 1)).toBeGreaterThanOrEqual(3)
    expect(contrast(luminance, 0)).toBeGreaterThanOrEqual(3)
  })

  // Outside sRGB a colour is clipped, differently from screen to screen.
  it("is inside sRGB", () => {
    const [l, c, h] = value.match(/[\d.]+/g)!.map(Number)
    const back = rgbaToOklch(parseColor(value)!)
    expect(back.l).toBeCloseTo(l * 100, 0)
    expect(back.c).toBeCloseTo(c, 2)
    expect(back.h).toBeCloseTo(h, 0)
  })
})
