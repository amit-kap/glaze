import { Separator } from "@amit-kap/glaze/components/separator"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value } from "../types"

const controls = {
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  text: {
    type: "text",
    label: "Text",
    default: "or",
    when: (values: Record<string, Value>) => values.label as boolean,
  },
  label: { type: "boolean", label: "Label", default: false },
} as const

// The line runs between two things: over each other, or side by side.
const BOX = {
  horizontal: "flex w-full max-w-xs flex-col items-center gap-4",
  vertical: "flex h-32 items-center gap-4",
}

export default definePlayground({
  controls,
  render({ orientation, text, label }) {
    return (
      <div className={BOX[orientation]}>
        <span>Sign in</span>
        <Separator orientation={orientation}>{label && text}</Separator>
        <span>Create account</span>
      </div>
    )
  },
  code({ orientation, text, label }) {
    return jsxElement(
      "div",
      [jsxProp("className", BOX[orientation])],
      [
        "<span>Sign in</span>",
        jsxElement(
          "Separator",
          orientation === "horizontal"
            ? []
            : [jsxProp("orientation", orientation)],
          label && text ? [jsxText(text)] : []
        ),
        "<span>Create account</span>",
      ]
    )
  },
})
