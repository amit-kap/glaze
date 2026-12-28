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

  it("reads the CSS colour names and transparent in any case", () => {
    expect(parseColor("red")).toEqual({ r: 255, g: 0, b: 0, a: 1 })
    expect(parseColor(" RebeccaPurple ")).toEqual({
      r: 102,
      g: 51,
      b: 153,
      a: 1,
    })
    expect(parseColor("lightgoldenrodyellow")).toMatchObject({ b: 210 })
    expect(parseColor("DarkSlateGrey")).toEqual(parseColor("darkslategray"))
    expect(parseColor("Transparent")).toEqual({ r: 0, g: 0, b: 0, a: 0 })
  })

  // The expected bytes are what Chrome paints.
  it("reads hwb, lab and lch", () => {
    const paint = (css: string) => {
      const c = parseColor(css)!
      return [c.r, c.g, c.b].map(Math.round)
    }
    expect(paint("hwb(90 20% 30%)")).toEqual([115, 179, 51])
    expect(paint("hwb(0.5turn 20% 10%)")).toEqual(paint("hwb(180 20 10)"))
    expect(paint("hwb(120 60% 60%)")).toEqual([128, 128, 128])
    expect(paint("lab(54.29 80.8 69.89)")).toEqual([255, 0, 0])
    expect(paint("lab(50% 40% -30%)")).toEqual(paint("lab(50 50 -37.5)"))
    expect(paint("lch(54.29 106.84 40.86)")).toEqual([255, 0, 0])
    expect(paint("lab(100 0 0)")).toEqual([255, 255, 255])
    // Outside sRGB the channels are clamped.
    expect(paint("lch(50% 150 40)").every((n) => n >= 0 && n <= 255)).toBe(true)
    expect(parseColor("lab(50 0 0 / 25%)")?.a).toBe(0.25)
    expect(parseColor("hwb(90 20%)")).toBeNull()
  })

  // The expected bytes are what Chrome paints. Under alpha 0 it keeps no colour.
  it("reads every angle unit and none as Chrome paints them", () => {
    const table: [string, number[]][] = [
      ["hsl(0.5turn 100% 50%)", [0, 255, 255, 255]],
      ["hsl(-0.25turn 100% 50%)", [128, 0, 255, 255]],
      ["hsl(1.25turn 100% 50%)", [128, 255, 0, 255]],
      ["hsl(3.14159265rad 100% 50%)", [0, 255, 255, 255]],
      ["hsl(-1.5707963rad 100% 50%)", [128, 0, 255, 255]],
      ["hsl(200grad 100% 50%)", [0, 255, 255, 255]],
      ["hsl(500grad 80% 40%)", [102, 184, 20, 255]],
      ["hsl(120deg 100% 25%)", [0, 128, 0, 255]],
      ["hsl(-120 100% 50%)", [0, 0, 255, 255]],
      ["hsl(480 100% 50%)", [0, 255, 0, 255]],
      ["hsl(1e-7turn 100% 50%)", [255, 0, 0, 255]],
      ["hsla(0.5turn, 100%, 50%, 0.5)", [0, 255, 255, 128]],
      ["hsl(none 100% 50%)", [255, 0, 0, 255]],
      ["hsl(120 none 50%)", [128, 128, 128, 255]],
      ["hsl(120 100% none)", [0, 0, 0, 255]],
      ["hsl(120 100% 50% / none)", [0, 0, 0, 0]],
      ["hsl(none none none)", [0, 0, 0, 255]],
      ["hwb(none 20% 10%)", [230, 51, 51, 255]],
      ["hwb(120 none 30%)", [0, 179, 0, 255]],
      ["hwb(120 30% none)", [77, 255, 77, 255]],
      ["hwb(120 30% 20% / none)", [0, 0, 0, 0]],
      ["hwb(400grad 20% 10%)", [230, 51, 51, 255]],
      ["rgb(none 128 255)", [0, 128, 255, 255]],
      ["rgb(255 none 128)", [255, 0, 128, 255]],
      ["rgb(255 128 none)", [255, 128, 0, 255]],
      ["rgb(255 128 0 / none)", [0, 0, 0, 0]],
      ["rgb(50% none 100% / 50%)", [128, 0, 255, 128]],
      ["rgb(1e-7 128 0)", [0, 128, 0, 255]],
      ["lab(none 20 30)", [42, 0, 0, 255]],
      ["lab(60 none 30)", [158, 144, 91, 255]],
      ["lab(60 20 none)", [178, 132, 145, 255]],
      ["lab(60 20 30 / none)", [0, 0, 0, 0]],
      ["lch(none 30 90)", [22, 0, 0, 255]],
      ["lch(60 none 90)", [145, 145, 145, 255]],
      ["lch(60 30 none)", [194, 124, 146, 255]],
      ["lch(60 30 0.25turn)", [158, 144, 91, 255]],
      ["lch(60 30 90 / none)", [0, 0, 0, 0]],
      ["oklab(none 0.05 0.05)", [0, 0, 0, 255]],
      ["oklab(0.7 none 0.1)", [183, 156, 81, 255]],
      ["oklab(70% 0.1 none)", [210, 132, 156, 255]],
      ["oklab(0.7 0.1 0.05 / none)", [0, 0, 0, 0]],
      ["oklab(1e-7 0 0)", [0, 0, 0, 255]],
      ["oklch(none 0.1 90)", [0, 2, 0, 255]],
      ["oklch(0.7 none 0)", [158, 158, 158, 255]],
      ["oklch(70% 0.1 none)", [210, 132, 156, 255]],
      ["oklch(0.7 0.1 0.5turn)", [75, 179, 161, 255]],
      ["oklch(0.7 0.1 3.14159265rad)", [75, 179, 161, 255]],
      ["oklch(0.7 0.1 200grad)", [75, 179, 161, 255]],
      ["oklch(0.7 0.1 -90deg)", [134, 155, 221, 255]],
      ["oklch(0.7 0.1 450)", [183, 156, 81, 255]],
      ["oklch(0.7 0.1 90 / none)", [0, 0, 0, 0]],
      ["color(srgb none 0.5 1)", [0, 128, 255, 255]],
      ["color(srgb 1 none 0.5)", [255, 0, 128, 255]],
      ["color(srgb 1 0.5 none)", [255, 128, 0, 255]],
      ["color(srgb 1 0.5 0 / none)", [0, 0, 0, 0]],
      ["color(srgb-linear none 0.5 1)", [0, 188, 255, 255]],
      ["color(display-p3 0.4 none 0.6)", [112, 0, 159, 255]],
    ]
    for (const [css, [r, g, b, a]] of table) {
      const c = parseColor(css)
      expect(c, css).not.toBeNull()
      const got = [c!.r, c!.g, c!.b, c!.a * 255]
      const want = a === 0 ? [got[0], got[1], got[2], 0] : [r, g, b, a]
      got.forEach((v, i) =>
        expect(Math.abs(v - want[i]), css).toBeLessThanOrEqual(1)
      )
    }
  })

  it("returns null for none in the comma syntax", () => {
    for (const value of [
      "hsl(none, 50%, 50%)",
      "hsl(120, none, 50%)",
      "hsla(120, 100%, 50%, none)",
      "rgb(none, 0, 0)",
      "rgba(1, 2, 3, none)",
    ])
      expect(parseColor(value), value).toBeNull()
  })

  it("returns null for values it cannot read", () => {
    for (const value of [
      "currentColor",
      "inherit",
      "Canvas",
      "constructor",
      "toString",
      "__proto__",
      "color-mix(in srgb, red, blue)",
      "lab(var(--l) 0 0)",
    ])
      expect(parseColor(value), value).toBeNull()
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
