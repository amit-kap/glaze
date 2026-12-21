import { StarIcon } from "lucide-react"

import { Tabs, TabsList, TabsTrigger } from "@amit-kap/glaze/components/tabs"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  count: { type: "number", label: "Tabs", default: 3, min: 2, max: 8 },
  label: { type: "text", label: "Label", default: "Tab {n}" },
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "line"],
    default: "default",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  icon: { type: "boolean", label: "Icon", default: false },
  position: {
    type: "enum",
    label: "Icon side",
    options: ["start", "end"],
    default: "start",
  },
} as const

const tabsOf = ({ count, label }: Values<typeof controls>) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    name: label.replaceAll("{n}", String(index + 1)),
  }))

export default definePlayground({
  controls,
  render(values) {
    const { count, orientation, variant, size, icon, position } = values
    return (
      // A tab that is taken away cannot stay the open one.
      <Tabs key={count} defaultValue="1" orientation={orientation}>
        <TabsList variant={variant} size={size} aria-label="Example">
          {tabsOf(values).map(({ value, name }) => (
            <TabsTrigger key={value} value={value}>
              {position === "start" && icon && <StarIcon />}
              {name}
              {position === "end" && icon && <StarIcon />}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    )
  },
  code(values) {
    const { orientation, variant, size, icon, position } = values
    const triggers = tabsOf(values).map(({ value, name }) => {
      const children = [jsxText(name)]
      if (icon)
        children[position === "start" ? "unshift" : "push"]("<StarIcon />")
      return jsxElement("TabsTrigger", [jsxProp("value", value)], children)
    })
    return jsxElement(
      "Tabs",
      [
        jsxProp("defaultValue", "1"),
        ...(orientation === "horizontal"
          ? []
          : [jsxProp("orientation", orientation)]),
      ],
      [
        jsxElement(
          "TabsList",
          [
            ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
            ...(size === "default" ? [] : [jsxProp("size", size)]),
          ],
          triggers
        ),
      ]
    )
  },
})
