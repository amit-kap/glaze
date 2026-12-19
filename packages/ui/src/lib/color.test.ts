import { describe, expect, it } from "vitest"
import {
  contrastRatio,
  formatColor,
  hslToRgba,
  hsvaToRgba,
  oklchToRgba,
  parseColor,
  rgbaToHsl,
  rgbaToHsva,
  rgbaToOklch,
} from "./color"

describe("parseColor and formatColor", () => {
  it("parses every supported notation", () => {
    expect(parseColor("#ff0000")).toMatchObject({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor("rgb(0 128 255 / 50%)")).toMatchObject({
      r: 0,
      g: 128,
      b: 255,
      a: 0.5,
    })
    expect(parseColor("hsl(120 100% 50%)")).toMatchObject({
      r: 0,
      g: 255,
      b: 0,
    })
    expect(parseColor("oklch(62.8% 0.258 29.23)")?.r).toBeGreaterThan(200)
  })

  it("returns null for values it cannot read", () => {
    expect(parseColor("not-a-colour")).toBeNull()
    expect(parseColor("var(--primary)")).toBeNull()
  })

  it("round-trips hex and rgb", () => {
    const red = parseColor("#3b82f6")!
    expect(formatColor(red, "hex")).toBe("#3B82F6")
    expect(formatColor(red, "rgb")).toMatch(/^rgb\(/)
    expect(parseColor(formatColor(red, "hsl"))?.b).toBeCloseTo(red.b, 0)
    expect(parseColor(formatColor(red, "oklch"))?.b).toBeCloseTo(red.b, 0)
  })
})

describe("colour conversions", () => {
  it("round-trips hsl", () => {
    const rgba = hslToRgba(210, 80, 45, 0.5)
    const hsl = rgbaToHsl(rgba)
    expect(hsl.h).toBeCloseTo(210, 1)
    expect(hsl.s).toBeCloseTo(80, 1)
    expect(hsl.l).toBeCloseTo(45, 1)
  })

  it("round-trips hsv and oklch", () => {
    const hsva = { h: 280, s: 0.6, v: 0.8, a: 1 }
    const back = rgbaToHsva(hsvaToRgba(hsva), 0)
    expect(back.h).toBeCloseTo(280, 0)
    expect(back.s).toBeCloseTo(0.6, 2)
    expect(back.v).toBeCloseTo(0.8, 2)
    const green = { r: 80, g: 180, b: 90, a: 1 }
    const oklch = rgbaToOklch(green)
    const oklchBack = oklchToRgba(oklch.l, oklch.c, oklch.h)
    expect(oklchBack.g).toBeCloseTo(180, 0)
  })

  it("keeps alpha", () => {
    const faded = hslToRgba(0, 100, 50, 0.25)
    expect(faded.a).toBe(0.25)
    expect(parseColor(formatColor(faded, "rgb"))?.a).toBeCloseTo(0.25, 2)
  })
})

describe("contrastRatio", () => {
  it("puts black on white at 21", () => {
    const black = parseColor("#000")!
    const white = parseColor("#fff")!
    expect(contrastRatio(black, white)).toBeCloseTo(21, 1)
    expect(contrastRatio(white, black)).toBeCloseTo(21, 1)
  })

  it("is 1 for a colour against itself", () => {
    const grey = parseColor("oklch(50% 0 0)")!
    expect(contrastRatio(grey, grey)).toBeCloseTo(1, 5)
  })
})
