import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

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
  label: { type: "text", label: "Label", default: "Button" },
  icon: { type: "boolean", label: "Icon", default: false },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
  iconOnly: { type: "boolean", label: "Icon only", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
  loading: { type: "boolean", label: "Loading", default: false },
} as const

// Icon only takes the icon size that matches, and always has the icon.
function parts({ size, iconOnly, icon }: Values<typeof controls>) {
  const own = iconOnly
    ? size === "default"
      ? ("icon" as const)
      : (`icon-${size}` as const)
    : size
  return { iconOnly, size: own, shown: iconOnly || icon }
}

export default definePlayground({
  controls,
  render(values) {
    const { variant, disabled, loading, label, position } = values
    const { iconOnly, size, shown } = parts(values)
    const side = iconOnly ? undefined : (`inline-${position}` as const)
    const mark = loading ? (
      <Spinner data-icon={side} />
    ) : (
      shown && <StarIcon data-icon={side} />
    )
    return (
      <Button
        variant={variant}
        size={size}
        disabled={disabled || loading}
        aria-label={iconOnly ? label || "Button" : undefined}
      >
        {position === "start" && mark}
        {!iconOnly && label}
        {position === "end" && mark}
      </Button>
    )
  },
  code(values) {
    const { variant, disabled, loading, label, position } = values
    const { iconOnly, size, shown } = parts(values)
    const tag = loading ? "Spinner" : shown && "StarIcon"
    const side = iconOnly ? "" : ` data-icon="inline-${position}"`
    const children = iconOnly ? [] : [jsxText(label)]
    if (tag)
      children[position === "start" ? "unshift" : "push"](`<${tag}${side} />`)
    return jsxElement(
      "Button",
      [
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(disabled || loading ? ["disabled"] : []),
        ...(iconOnly ? [jsxProp("aria-label", label || "Button")] : []),
      ],
      children
    )
  },
})
