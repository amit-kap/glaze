import { StarIcon } from "lucide-react"

import { Badge } from "@amit-kap/glaze/components/badge"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: [
      "default",
      "secondary",
      "destructive",
      "outline",
      "ghost",
      "link",
      "quiet",
      "success",
      "warning",
      "status",
      "critical",
      "high",
      "medium",
      "low",
    ],
    default: "default",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default"],
    default: "default",
  },
  label: { type: "text", label: "Label", default: "Badge" },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
    when: (values: Record<string, Value>) => values.icon as boolean,
  },
  icon: { type: "boolean", label: "Icon", default: false },
} as const

export default definePlayground({
  controls,
  render({ variant, size, label, position, icon }) {
    const mark = icon && <StarIcon data-icon={`inline-${position}`} />
    return (
      <Badge variant={variant} size={size}>
        {position === "start" && mark}
        {label}
        {position === "end" && mark}
      </Badge>
    )
  },
  code({ variant, size, label, position, icon }) {
    const children = [jsxText(label)]
    if (icon)
      children[position === "start" ? "unshift" : "push"](
        `<StarIcon data-icon="inline-${position}" />`
      )
    return jsxElement(
      "Badge",
      [
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
      ],
      children
    )
  },
})
