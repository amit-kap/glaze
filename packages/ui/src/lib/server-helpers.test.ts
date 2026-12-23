// @vitest-environment node
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// Vitest ignores "use client", so only the source shows it. A server component
// cannot use what is exported through a "use client" file: neither the file a
// helper is imported from nor the one that defines it may be one.
const helpers = [
  ["contrastLevel", "contrast-badge", "contrast-badge"],
  ["shortcutKeys", "shortcut-recorder", "shortcut-recorder.shared"],
  ["gradientCss", "gradient-editor", "gradient-editor.shared"],
  ["navigationMenuTriggerStyle", "navigation-menu", "navigation-menu"],
  ["tabsListVariants", "tabs", "tabs"],
  ["numberFieldVariants", "number-field", "number-field.shared"],
  ["checker", "color-swatch", "color-swatch"],
  ["FONT_WEIGHTS", "font-picker", "font-picker.shared"],
] as const

const source = (name: string) =>
  readFileSync(new URL(`../components/${name}.tsx`, import.meta.url), "utf8")

describe("helpers a server component can use", () => {
  it.each(helpers)("%s from components/%s", async (name, entry, home) => {
    for (const file of [entry, home])
      expect(source(file), file).not.toMatch(/^["']use client["']/m)
    const exported = await import(`../components/${entry}.tsx`)
    expect(exported[name]).toBeDefined()
  })
})
