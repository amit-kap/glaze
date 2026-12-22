import { describe, expect, it } from "vitest"

import {
  shortcutKeys,
  type ShortcutStroke,
} from "../components/shortcut-recorder"

const stroke = (
  code: string,
  key: string,
  held: Partial<ShortcutStroke> = {}
): ShortcutStroke => ({
  code,
  key,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...held,
})
const all = { metaKey: true, ctrlKey: true, altKey: true, shiftKey: true }

describe("shortcutKeys", () => {
  it("names the modifiers for the platform, in its order", () => {
    const press = stroke("KeyK", "k", all)
    expect(shortcutKeys(press, "mac")).toEqual(["⌃", "⌥", "⇧", "⌘", "K"])
    expect(shortcutKeys(press, "other")).toEqual([
      "Ctrl",
      "Alt",
      "Shift",
      "Meta",
      "K",
    ])
  })

  it("takes a Latin letter from the layout, else from the key's place", () => {
    expect(shortcutKeys(stroke("KeyQ", "a"), "mac")).toEqual(["A"])
    expect(shortcutKeys(stroke("KeyA", "ש"), "mac")).toEqual(["A"])
    expect(shortcutKeys(stroke("KeyK", "˚"), "mac")).toEqual(["K"])
  })

  it("names digits, punctuation and the other keys", () => {
    expect(shortcutKeys(stroke("Digit1", "!"), "mac")).toEqual(["1"])
    expect(shortcutKeys(stroke("Numpad1", "1"), "mac")).toEqual(["Num 1"])
    expect(shortcutKeys(stroke("Slash", "?"), "other")).toEqual(["/"])
    expect(shortcutKeys(stroke("Backspace", "Backspace"), "mac")).toEqual(["⌫"])
    expect(shortcutKeys(stroke("ArrowUp", "ArrowUp"), "other")).toEqual(["Up"])
    expect(shortcutKeys(stroke("F5", "F5"), "other")).toEqual(["F5"])
  })
})
