import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Kbd, KbdGroup } from "@amit-kap/glaze/components/kbd"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const MODIFIERS = ["⌘", "⇧", "⌥"]

const controls = {
  count: { type: "number", label: "Keys", default: 2, min: 1, max: 4 },
  label: { type: "text", label: "Last key", default: "K" },
  button: { type: "boolean", label: "In a button", default: false },
  icon: { type: "boolean", label: "Icon", default: false },
} as const

const keysOf = ({ count, label }: Values<typeof controls>) => [
  ...MODIFIERS.slice(0, count - 1),
  label,
]

export default definePlayground({
  controls,
  render(values) {
    const { button, icon } = values
    const keys = keysOf(values).map((key, index) => (
      <Kbd key={index}>
        {icon && index === 0 && <StarIcon />}
        {key}
      </Kbd>
    ))
    const shortcut = keys.length > 1 ? <KbdGroup>{keys}</KbdGroup> : keys[0]
    return button ? (
      <Button variant="outline">Search {shortcut}</Button>
    ) : (
      <div>{shortcut}</div>
    )
  },
  code(values) {
    const { button, icon } = values
    const keys = keysOf(values).map((key, index) =>
      jsxElement(
        "Kbd",
        [],
        [...(icon && index === 0 ? ["<StarIcon />"] : []), jsxText(key)]
      )
    )
    const shortcut =
      keys.length > 1 ? jsxElement("KbdGroup", [], keys) : keys[0]
    return button
      ? jsxElement(
          "Button",
          [jsxProp("variant", "outline")],
          ["Search", shortcut]
        )
      : shortcut
  },
})
