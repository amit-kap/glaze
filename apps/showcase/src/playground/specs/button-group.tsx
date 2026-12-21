import { StarIcon } from "lucide-react"
import * as React from "react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@amit-kap/glaze/components/button-group"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "outline", "secondary"],
    default: "outline",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  label: { type: "text", label: "Label", default: "Item {n}" },
  count: { type: "number", label: "Buttons", default: 3, min: 2, max: 6 },
  icon: { type: "boolean", label: "Icon", default: false },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
  separator: { type: "boolean", label: "Separators", default: false },
} as const

const namesOf = ({ count, label }: Values<typeof controls>) =>
  Array.from({ length: count }, (_, index) =>
    label.replaceAll("{n}", String(index + 1))
  )

// A separator runs across the group, so it turns with it.
const across = (orientation: string) =>
  orientation === "vertical" ? "horizontal" : "vertical"

export default definePlayground({
  controls,
  render(values) {
    const { variant, size, orientation, icon, position, separator } = values
    const mark = icon && <StarIcon data-icon={`inline-${position}`} />
    return (
      <ButtonGroup orientation={orientation} aria-label="Example">
        {namesOf(values).map((name, index) => (
          <React.Fragment key={index}>
            {separator && index > 0 && (
              <ButtonGroupSeparator orientation={across(orientation)} />
            )}
            <Button variant={variant} size={size}>
              {position === "start" && mark}
              {name}
              {position === "end" && mark}
            </Button>
          </React.Fragment>
        ))}
      </ButtonGroup>
    )
  },
  code(values) {
    const { variant, size, orientation, icon, position, separator } = values
    const props = [
      ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
      ...(size === "default" ? [] : [jsxProp("size", size)]),
    ]
    const children = namesOf(values).flatMap((name, index) => {
      const content = [jsxText(name)]
      if (icon)
        content[position === "start" ? "unshift" : "push"](
          `<StarIcon data-icon="inline-${position}" />`
        )
      const button = jsxElement("Button", props, content)
      if (!separator || index === 0) return [button]
      // Vertical is the separator's default.
      const turned =
        orientation === "vertical" ? [jsxProp("orientation", "horizontal")] : []
      return [jsxElement("ButtonGroupSeparator", turned, []), button]
    })
    return jsxElement(
      "ButtonGroup",
      orientation === "horizontal" ? [] : [jsxProp("orientation", orientation)],
      children
    )
  },
})
