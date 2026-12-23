// @vitest-environment node
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { resolveToken, themeScript, themeScriptHash } from "./theme"

describe("resolveToken", () => {
  it("gives null on the server, where nothing is painted", () => {
    expect(typeof document).toBe("undefined")
    expect(resolveToken("--sunken", "light")).toBeNull()
    expect(resolveToken("sunken", "dark")).toBeNull()
  })
})

describe("themeScript and themeScriptHash", () => {
  // Vitest ignores "use client", so only the source shows it. A server component
  // that calls a function exported through a "use client" file fails to build.
  it.each(["theme.tsx", "theme-script.ts"])(
    "stay callable from a server component: %s is not a client file",
    (file) => {
      const source = readFileSync(new URL(file, import.meta.url), "utf8")
      expect(source).not.toMatch(/^["']use client["']/m)
    }
  )

  it("reach the theme entry straight from theme-script", () => {
    const entry = readFileSync(new URL("theme.tsx", import.meta.url), "utf8")
    expect(entry).toMatch(
      /export \{[^}]*themeScript,[^}]*themeScriptHash[^}]*\} from "@amit-kap\/glaze\/lib\/theme-script"/
    )
    expect(typeof themeScript).toBe("function")
    expect(typeof themeScriptHash).toBe("function")
  })
})
