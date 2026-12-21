import { StarIcon } from "lucide-react"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@amit-kap/glaze/components/toggle-group"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "outline"],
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
  count: { type: "number", label: "Items", default: 3, min: 2, max: 6 },
  spacing: { type: "number", label: "Spacing", default: 2, min: 0, max: 4 },
  icon: { type: "boolean", label: "Icon", default: false },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
  iconOnly: { type: "boolean", label: "Icon only", default: false },
  fullWidth: { type: "boolean", label: "Full width", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const itemsOf = ({ count, label }: Values<typeof controls>) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    name: label.replaceAll("{n}", String(index + 1)),
  }))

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
    const { variant, orientation, spacing, position } = values
    const { iconOnly, fullWidth, disabled, count } = values
    const { size, shown } = parts(values)
    const mark = shown && (
      <StarIcon data-icon={iconOnly ? undefined : `inline-${position}`} />
    )
    return (
      <div className={fullWidth ? "w-full max-w-120" : undefined}>
        <ToggleGroup
          key={count}
          defaultValue={["1"]}
          variant={variant}
          size={size}
          orientation={orientation}
          spacing={spacing}
          fullWidth={fullWidth}
          disabled={disabled}
          aria-label="Example"
        >
          {itemsOf(values).map(({ value, name }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              aria-label={iconOnly ? name || value : undefined}
            >
              {position === "start" && mark}
              {!iconOnly && name}
              {position === "end" && mark}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    )
  },
  code(values) {
    const { variant, orientation, spacing, position } = values
    const { iconOnly, fullWidth, disabled } = values
    const { size, shown } = parts(values)
    const items = itemsOf(values).map(({ value, name }) => {
      const children = iconOnly ? [] : [jsxText(name)]
      if (shown) {
        const side = iconOnly ? "" : ` data-icon="inline-${position}"`
        children[position === "start" ? "unshift" : "push"](
          `<StarIcon${side} />`
        )
      }
      return jsxElement(
        "ToggleGroupItem",
        [
          jsxProp("value", value),
          ...(iconOnly ? [jsxProp("aria-label", name || value)] : []),
        ],
        children
      )
    })
    return jsxElement(
      "ToggleGroup",
      [
        'defaultValue={["1"]}',
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(orientation === "horizontal"
          ? []
          : [jsxProp("orientation", orientation)]),
        ...(spacing === 2 ? [] : [`spacing={${spacing}}`]),
        ...(fullWidth ? ["fullWidth"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      items
    )
  },
})
