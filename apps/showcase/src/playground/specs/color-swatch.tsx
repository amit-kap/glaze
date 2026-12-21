import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "sm", "md"],
    default: "sm",
  },
  value: {
    type: "enum",
    label: "Color",
    options: ["#6B97FF", "#F472B6", "#22C55E", "#6B97FF80"],
    names: {
      "#6B97FF": "Blue",
      "#F472B6": "Pink",
      "#22C55E": "Green",
      "#6B97FF80": "Half",
    },
    default: "#6B97FF",
  },
  button: { type: "boolean", label: "Button", default: false },
} as const

export default definePlayground({
  controls,
  render({ size, value, button }) {
    return (
      <ColorSwatch
        value={value}
        size={size}
        label={`Color ${value}`}
        render={button ? <button type="button" /> : undefined}
        className={
          button
            ? "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
            : undefined
        }
      />
    )
  },
  code({ size, value, button }) {
    return jsxElement(
      "ColorSwatch",
      [
        jsxProp("value", value),
        ...(size === "sm" ? [] : [jsxProp("size", size)]),
        jsxProp("label", `Color ${value}`),
        ...(button
          ? [
              'render={<button type="button" />}',
              jsxProp(
                "className",
                "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              ),
            ]
          : []),
      ],
      []
    )
  },
})
