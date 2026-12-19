import { describe, expect, it } from "vitest"
import { builtInThemes, parseConfig } from "./config"

describe("parseConfig", () => {
  it("accepts a valid config and fills defaults", () => {
    const config = parseConfig({
      version: 1,
      name: "ocean",
      color: { light: { primary: "oklch(50% 0.2 240)" } },
    })
    expect(config.name).toBe("ocean")
    expect(config.extends).toBe("nova")
    expect(config.color?.light?.primary).toBe("oklch(50% 0.2 240)")
    expect(builtInThemes).toEqual(["nova"])
  })

  it("rejects a CSS value that could break out of the declaration", () => {
    expect(() =>
      parseConfig({
        version: 1,
        name: "bad",
        color: { light: { primary: "red; } body { display: none" } },
      })
    ).toThrow(/single CSS value/)
  })

  it("moves legacy names in an old file", () => {
    const config = parseConfig({
      version: 1,
      name: "old",
      extends: "vega",
      color: {
        light: {
          canvas: "#ffffff",
          ink: "#111111",
          warning: "oklch(70% 0.1 80)",
          info: "#123456",
        },
      },
    })
    expect(config.extends).toBe("nova")
    expect(config.color?.light?.background).toBe("#ffffff")
    expect(config.color?.light?.foreground).toBe("#111111")
    expect(config.color?.light?.["severity-medium"]).toBe("oklch(70% 0.1 80)")
    expect("warning" in (config.color?.light ?? {})).toBe(false)
    expect("info" in (config.color?.light ?? {})).toBe(false)
  })

  it("keeps new Warning and Success as their own colours", () => {
    const config = parseConfig({
      version: 1,
      name: "new",
      color: {
        light: {
          warning: "oklch(70% 0.1 80)",
          success: "oklch(60% 0.1 150)",
        },
      },
    })
    expect(config.color?.light?.warning).toBe("oklch(70% 0.1 80)")
    expect(config.color?.light?.success).toBe("oklch(60% 0.1 150)")
  })

  it("rejects a built-in theme name as the new name", () => {
    expect(() => parseConfig({ version: 1, name: "nova" })).toThrow(/built-in/)
  })
})
