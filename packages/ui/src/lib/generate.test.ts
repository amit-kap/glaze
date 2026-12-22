import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { parseConfig } from "./config"
import { generateThemeCss, readEmbeddedConfig, readThemeCss } from "./generate"

const base = `:where(:root), [data-theme="nova"] {
  --primary: oklch(20% 0 0);
  --brand: oklch(20% 0 0);
  --radius: 0.625rem;
}
:where(.dark), [data-theme="nova"].dark {
  --primary: oklch(90% 0 0);
  --radius: 0.625rem;
}
`

describe("generateThemeCss", () => {
  it("writes the icon line width, an optional input", () => {
    const css = generateThemeCss(
      parseConfig({
        version: 1,
        name: "ocean",
        space: { "icon-stroke": "1.25px" },
      }),
      base
    )
    expect(readThemeCss(css).light.get("--icon-stroke")).toBe("1.25px")
    expect(
      generateThemeCss(parseConfig({ version: 1, name: "ocean" }), base)
    ).not.toContain("--icon-stroke")
  })

  it("writes the checkerboard inputs, colours per mode", () => {
    const nova = readFileSync(
      new URL("../styles/themes/nova.css", import.meta.url),
      "utf8"
    )
    const follows = readThemeCss(
      generateThemeCss(parseConfig({ version: 1, name: "ocean" }), nova)
    )
    for (const mode of ["light", "dark"] as const) {
      expect(follows[mode].get("--checker-a")).toBe("var(--background)")
      expect(follows[mode].get("--checker-b")).toBe("var(--border)")
    }
    expect(follows.light.get("--checker-size")).toBe("4px")

    const set = readThemeCss(
      generateThemeCss(
        parseConfig({
          version: 1,
          name: "ocean",
          color: { light: { "checker-a": "red", "checker-b": "blue" } },
          space: { "checker-size": "8px" },
        }),
        nova
      )
    )
    expect(set.light.get("--checker-a")).toBe("red")
    expect(set.light.get("--checker-b")).toBe("blue")
    expect(set.light.get("--checker-size")).toBe("8px")
    // a light colour stays out of dark
    expect(set.dark.get("--checker-a")).toBe("var(--background)")
  })

  it("writes the theme rule under its own name", () => {
    const css = generateThemeCss(
      parseConfig({
        version: 1,
        name: "ocean",
        color: { light: { primary: "oklch(50% 0.2 240)" } },
      }),
      base
    )
    expect(css).toContain('[data-theme="ocean"]')
    expect(css).toContain("--primary: oklch(50% 0.2 240);")
    expect(css).toContain("Glaze theme v1")
    const parsed = readThemeCss(css)
    expect(parsed.light.get("--primary")).toBe("oklch(50% 0.2 240)")
  })

  it("sets shared values in light and, where the base has one, dark", () => {
    const css = generateThemeCss(
      parseConfig({ version: 1, name: "round", shape: { radius: "1rem" } }),
      base
    )
    const parsed = readThemeCss(css)
    expect(parsed.light.get("--radius")).toBe("1rem")
    expect(parsed.dark.get("--radius")).toBe("1rem")
  })

  it("leaves dark alone when only light changes", () => {
    const css = generateThemeCss(
      parseConfig({
        version: 1,
        name: "day",
        color: { light: { primary: "oklch(40% 0.1 200)" } },
      }),
      base
    )
    const parsed = readThemeCss(css)
    expect(parsed.light.get("--primary")).toBe("oklch(40% 0.1 200)")
    expect(parsed.dark.get("--primary")).toBe("oklch(90% 0 0)")
  })

  it("embeds the config so the file opens back", () => {
    const config = parseConfig({ version: 1, name: "round" })
    const css = generateThemeCss(config, base)
    expect(readEmbeddedConfig(css)).toEqual(config)
  })

  it("reads light, dark and pin blocks separately", () => {
    const css = `:where(:root), [data-theme="nova"] { --primary: red; }
[data-theme="nova"].dark { --primary: blue; }
[data-theme="nova"]:not(.dark, .dark *) { --muted: grey; }`
    const parsed = readThemeCss(css)
    expect(parsed.light.get("--primary")).toBe("red")
    expect(parsed.dark.get("--primary")).toBe("blue")
    expect(parsed.pins.get("--muted")).toBe("grey")
  })

  it("fails loudly on nested rules instead of misreading them", () => {
    expect(() =>
      readThemeCss(`[data-theme="x"] { @media (min-width: 1px) { --a: red; } }`)
    ).toThrow(/nested rule/)
  })

  it("fails on an unclosed block or a malformed declaration", () => {
    expect(() => readThemeCss(`[data-theme="x"] { --a: red;`)).toThrow(
      /unclosed/
    )
    expect(() => readThemeCss(`[data-theme="x"] { --a red; }`)).toThrow(
      /not a declaration/
    )
  })
})
