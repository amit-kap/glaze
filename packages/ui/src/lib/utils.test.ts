import { describe, expect, it } from "vitest"
import { cn } from "./utils"

describe("cn", () => {
  it("reads bg-checker as an image, not a colour", () => {
    expect(cn("bg-muted bg-checker")).toBe("bg-muted bg-checker")
    expect(cn("bg-checker bg-card")).toBe("bg-checker bg-card")
    expect(cn("bg-checker bg-none")).toBe("bg-none")
  })
})
