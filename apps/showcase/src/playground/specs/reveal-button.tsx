import { StarIcon } from "lucide-react"

import { RevealButton } from "@amit-kap/glaze/components/reveal-button"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: [
      "default",
      "outline",
      "secondary",
      "ghost",
      "destructive",
      "link",
    ],
    default: "default",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  label: { type: "text", label: "Label", default: "Add to favorites" },
  iconSide: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ variant, size, label, iconSide, disabled }) {
    return (
      <RevealButton
        variant={variant}
        size={size}
        label={label || "Button"}
        iconSide={iconSide}
        disabled={disabled}
      >
        <StarIcon />
      </RevealButton>
    )
  },
  code({ variant, size, label, iconSide, disabled }) {
    return jsxElement(
      "RevealButton",
      [
        jsxProp("label", label || "Button"),
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(iconSide === "start" ? [] : [jsxProp("iconSide", iconSide)]),
        ...(disabled ? ["disabled"] : []),
      ],
      ["<StarIcon />"]
    )
  },
})
