// @vitest-environment node
import { describe, expect, it } from "vitest"
import { resolveToken } from "./theme"

describe("resolveToken", () => {
  it("gives null on the server, where nothing is painted", () => {
    expect(typeof document).toBe("undefined")
    expect(resolveToken("--sunken", "light")).toBeNull()
    expect(resolveToken("sunken", "dark")).toBeNull()
  })
})
