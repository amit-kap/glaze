import { describe, expect, it } from "vitest"
import { parseConfig } from "./config"
import {
  generateThemeCss,
  readEmbeddedConfig,
  readThemeCss,
} from "./generate"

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
  it("writes the theme rule under its own name", () => {
    const css = generateThemeCss(
      parseConfig({
        version: 1,
        name: "ocean",
        color: { light: { primary: "oklch(50% 0.2 240)" } },
      }),
      base
    )
    expect(css).toContain("[data-theme=\"ocean\"]")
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
})
