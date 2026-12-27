import { StarIcon } from "lucide-react"
import * as React from "react"

import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "ghost"],
    default: "default",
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
  label: { type: "text", label: "Label", default: "Option {n}" },
  count: { type: "number", label: "Options", default: 3, min: 2, max: 6 },
  icon: { type: "boolean", label: "Icon", default: false },
  iconOnly: { type: "boolean", label: "Icon only", default: false },
  fullWidth: { type: "boolean", label: "Full width", default: false },
  manual: { type: "boolean", label: "Last on click only", default: false },
} as const

const optionsOf = ({ count, label, manual }: Values<typeof controls>) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    label: label.replaceAll("{n}", String(index + 1)),
    activation: manual && index === count - 1 ? ("manual" as const) : undefined,
  }))

function Preview(values: Values<typeof controls>) {
  const { variant, size, orientation, icon, iconOnly, fullWidth } = values
  const [value, setValue] = React.useState("1")
  const options = optionsOf(values).map((option) => ({
    ...option,
    icon: icon || iconOnly ? <StarIcon /> : undefined,
  }))
  return (
    <SegmentedControl
      label="Example"
      variant={variant}
      size={size}
      orientation={orientation}
      iconOnly={iconOnly}
      fullWidth={fullWidth}
      value={value}
      onValueChange={setValue}
      options={options}
    />
  )
}

export default definePlayground({
  controls,
  render(values) {
    return (
      <div
        className={
          values.fullWidth
            ? "w-full max-w-120"
            : "flex max-w-full justify-center"
        }
      >
        {/* The chosen option may be one that was taken away. */}
        <Preview key={values.count} {...values} />
      </div>
    )
  },
  code(values) {
    const { variant, size, orientation, icon, iconOnly, fullWidth } = values
    const mark = icon || iconOnly ? ", icon: <StarIcon />" : ""
    const options = optionsOf(values)
      .map(({ value, label, activation }) => {
        const by = activation ? `, activation: "${activation}"` : ""
        return `    { value: "${value}", label: ${JSON.stringify(label)}${mark}${by} },`
      })
      .join("\n")
    return jsxElement(
      "SegmentedControl",
      [
        jsxProp("label", "Example"),
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(orientation === "horizontal"
          ? []
          : [jsxProp("orientation", orientation)]),
        ...(iconOnly ? ["iconOnly"] : []),
        ...(fullWidth ? ["fullWidth"] : []),
        "value={value}",
        "onValueChange={setValue}",
        `options={[\n${options}\n  ]}`,
      ],
      []
    )
  },
})
