import { StarIcon } from "lucide-react"

import { Toggle } from "@amit-kap/glaze/components/toggle"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "outline"],
    default: "default",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  label: { type: "text", label: "Label", default: "Toggle" },
  icon: { type: "boolean", label: "Icon", default: false },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
  iconOnly: { type: "boolean", label: "Icon only", default: false },
  pressed: { type: "boolean", label: "Pressed", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

// Icon only takes the icon size that matches, and always has the icon.
function parts({ size, iconOnly, icon }: Values<typeof controls>) {
  const own = iconOnly
    ? size === "default"
      ? ("icon" as const)
      : (`icon-${size}` as const)
    : size
  return { size: own, shown: iconOnly || icon }
}

export default definePlayground({
  controls,
  render(values) {
    const { variant, label, position, iconOnly, pressed, disabled } = values
    const { size, shown } = parts(values)
    const mark = shown && (
      <StarIcon data-icon={iconOnly ? undefined : `inline-${position}`} />
    )
    return (
      // The control sets how it starts; pressing it works from there.
      <Toggle
        key={String(pressed)}
        defaultPressed={pressed}
        variant={variant}
        size={size}
        disabled={disabled}
        aria-label={iconOnly ? label || "Toggle" : undefined}
      >
        {position === "start" && mark}
        {!iconOnly && label}
        {position === "end" && mark}
      </Toggle>
    )
  },
  code(values) {
    const { variant, label, position, iconOnly, pressed, disabled } = values
    const { size, shown } = parts(values)
    const children = iconOnly ? [] : [jsxText(label)]
    if (shown) {
      const side = iconOnly ? "" : ` data-icon="inline-${position}"`
      children[position === "start" ? "unshift" : "push"](`<StarIcon${side} />`)
    }
    return jsxElement(
      "Toggle",
      [
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(pressed ? ["defaultPressed"] : []),
        ...(disabled ? ["disabled"] : []),
        ...(iconOnly ? [jsxProp("aria-label", label || "Toggle")] : []),
      ],
      children
    )
  },
})
